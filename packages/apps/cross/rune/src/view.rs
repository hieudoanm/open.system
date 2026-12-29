use rune::{col, el, row, text, Align, Color, El, ScrollSpec, TextStyle};
use rune_kit::{Button, ButtonVariant, ControlSize, Kit};

use crate::data::{format_bytes, format_rate, format_uptime, percent, Snapshot};
use crate::ports::HardwarePort;
use crate::state::State;
use crate::theme;

fn heading(size: f32, weight: f32) -> TextStyle {
    TextStyle::new(size, weight).lh(size * 1.15)
}

fn card(children: Vec<El>, k: &Kit) -> El {
    col()
        .w_full()
        .gap(10.0)
        .padding(16.0)
        .fill(k.c.layer_01)
        .gradient(
            theme::with_alpha(k.c.layer_01, 0.96),
            theme::with_alpha(k.c.bg_deep, 0.98),
        )
        .border(1.0, k.c.border_muted)
        .radius(14.0)
        .clip_rounded(14.0)
        .shadow(10.0, 28.0, theme::with_alpha(Color::BLACK, 0.16))
        .children(children)
}

fn label(content: impl Into<String>, k: &Kit) -> El {
    text(content.into().to_uppercase())
        .font(k.ty.caption().tracking(0.8))
        .color(k.c.text_faint)
        .truncate()
}

fn meter(value: f32, color: Color, k: &Kit) -> El {
    let value = value.clamp(0.0, 100.0);
    el().w_full()
        .h(6.0)
        .fill(theme::with_alpha(k.c.text_base, 0.08))
        .radius(3.0)
        .clip_rounded(3.0)
        .child(
            el().absolute(0.0, 0.0)
                .w_frac(value / 100.0)
                .h_full()
                .fill(color)
                .radius(3.0),
        )
}

fn hero_metric(
    title: &'static str,
    value: String,
    detail: String,
    percent_value: f32,
    color: Color,
    k: &Kit,
) -> El {
    card(
        vec![
            row()
                .w_full()
                .items_center()
                .child(label(title, k))
                .child(el().grow(1.0))
                .child(el().size(8.0, 8.0).fill(color).radius(4.0).shadow(
                    0.0,
                    8.0,
                    theme::with_alpha(color, 0.45),
                )),
            text(value)
                .font(heading(30.0, 560.0))
                .color(k.c.text_base)
                .truncate(),
            text(detail)
                .font(k.ty.caption())
                .color(k.c.text_muted)
                .truncate(),
            meter(percent_value, color, k),
        ],
        k,
    )
    .grow(1.0)
    .flex_basis(0.0)
    .min_w(0.0)
}

fn info_row(name: &'static str, value: String, k: &Kit) -> El {
    row()
        .w_full()
        .items_center()
        .gap(12.0)
        .child(
            text(name)
                .font(k.ty.small)
                .color(k.c.text_faint)
                .w(108.0)
                .truncate(),
        )
        .child(
            text(value)
                .font(k.ty.mono)
                .color(k.c.text_base)
                .truncate()
                .align(Align::End)
                .grow(1.0)
                .flex_basis(0.0),
        )
}

fn section(title: &'static str, rows: Vec<El>, k: &Kit) -> El {
    card(
        vec![label(title, k), col().w_full().gap(9.0).children(rows)],
        k,
    )
}

fn port_row(port: &HardwarePort, k: &Kit) -> El {
    let value = if port.detail.is_empty() {
        format!("{} × {}", port.count, port.connector)
    } else {
        format!("{} × {} · {}", port.count, port.connector, port.detail)
    };
    row().w_full().items_center().child(
        text(value)
            .font(k.ty.small)
            .color(k.c.text_base)
            .truncate()
            .grow(1.0)
            .flex_basis(0.0),
    )
}

fn ports_section(snapshot: &Snapshot, k: &Kit) -> El {
    let rows = if snapshot.ports.is_empty() {
        vec![info_row("DETECTION", "No built-in ports found".into(), k)]
    } else {
        snapshot
            .ports
            .iter()
            .map(|port| port_row(port, k))
            .collect()
    };
    section("PORTS", rows, k)
}

fn section_grid(children: Vec<El>) -> El {
    row().w_full().gap(14.0).children(
        children
            .into_iter()
            .map(|child| child.grow(1.0).flex_basis(0.0).min_w(0.0)),
    )
}

fn core_bars(snapshot: &Snapshot, k: &Kit) -> Vec<El> {
    snapshot
        .core_usages
        .iter()
        .take(12)
        .map(|(name, usage)| {
            row()
                .w_full()
                .items_center()
                .gap(8.0)
                .child(
                    text(name)
                        .font(k.ty.caption())
                        .color(k.c.text_faint)
                        .w(48.0),
                )
                .child(el().grow(1.0).flex_basis(0.0).min_w(0.0).child(meter(
                    *usage,
                    theme::accent_hot(),
                    k,
                )))
                .child(
                    text(format!("{usage:.0}%"))
                        .font(k.ty.mono)
                        .color(k.c.text_muted)
                        .w(34.0)
                        .align(Align::End),
                )
        })
        .collect()
}

fn battery_copy(snapshot: &Snapshot) -> (String, String, f32) {
    let value = snapshot
        .battery_percent
        .map(|percent| format!("{percent:.0}%"))
        .unwrap_or_else(|| "—".into());
    let state = snapshot
        .battery_state
        .clone()
        .unwrap_or_else(|| "desktop or unavailable".into());
    (value, state, snapshot.battery_percent.unwrap_or(0.0))
}

pub fn view(state: &State, k: &Kit) -> El {
    let snapshot = &state.snapshot;
    let memory_percent = percent(snapshot.memory_used, snapshot.memory_total);
    let disk_percent = percent(snapshot.disk_used, snapshot.disk_total);
    let (battery_value, battery_state, battery_percent) = battery_copy(snapshot);
    let gpu_usage = snapshot.gpu_usage.unwrap_or(0.0);

    let header = row()
        .w_full()
        .items_center()
        .gap(12.0)
        .child(
            el().size(34.0, 34.0)
                .center()
                .fill(theme::accent())
                .gradient(theme::accent_hot(), theme::accent())
                .radius(9.0)
                .shadow(0.0, 16.0, theme::with_alpha(theme::accent(), 0.36))
                .child(
                    text("◆")
                        .font(TextStyle::new(14.0, 600.0))
                        .color(Color::WHITE),
                ),
        )
        .child(
            col()
                .gap(1.0)
                .child(
                    text("OpenSystem")
                        .font(heading(18.0, 620.0))
                        .color(k.c.text_base),
                )
                .child(
                    text(format!("{} · {}", snapshot.model, snapshot.os_version))
                        .font(k.ty.caption())
                        .color(k.c.text_faint)
                        .truncate(),
                ),
        )
        .child(el().grow(1.0))
        .child(
            row()
                .items_center()
                .gap(7.0)
                .padding(8.0)
                .fill(theme::with_alpha(theme::success(), 0.10))
                .border(1.0, theme::with_alpha(theme::success(), 0.20))
                .radius(999.0)
                .child(el().size(6.0, 6.0).fill(theme::success()).radius(3.0))
                .child(
                    text(format!(
                        "Live · uptime {}",
                        format_uptime(snapshot.uptime_secs)
                    ))
                    .font(k.ty.caption())
                    .color(theme::success()),
                ),
        )
        .child(
            Button::new(state.theme.label())
                .variant(ButtonVariant::Outline)
                .control_size(ControlSize::Small)
                .on_press(|s: &mut State| s.theme = s.theme.cycle())
                .build(k),
        );

    let hero = row()
        .w_full()
        .gap(14.0)
        .child(hero_metric(
            "CPU load",
            format!("{:.0}%", snapshot.cpu_usage),
            format!(
                "{} · {}P/{}L cores",
                snapshot.cpu_brand, snapshot.physical_cores, snapshot.logical_cores
            ),
            snapshot.cpu_usage,
            theme::accent_hot(),
            k,
        ))
        .child(hero_metric(
            "Memory",
            format!("{memory_percent:.0}%"),
            format!(
                "{} of {} used",
                format_bytes(snapshot.memory_used),
                format_bytes(snapshot.memory_total)
            ),
            memory_percent,
            theme::cyan(),
            k,
        ))
        .child(hero_metric(
            "Storage",
            format!("{disk_percent:.0}%"),
            format!(
                "{} free of {}",
                format_bytes(snapshot.disk_total.saturating_sub(snapshot.disk_used)),
                format_bytes(snapshot.disk_total)
            ),
            disk_percent,
            theme::violet(),
            k,
        ))
        .child(hero_metric(
            "Battery",
            battery_value,
            battery_state,
            battery_percent,
            theme::success(),
            k,
        ));

    let hardware = section(
        "Hardware",
        vec![
            info_row("Hostname", snapshot.host_name.clone(), k),
            info_row("Machine", snapshot.model.clone(), k),
            info_row("Architecture", snapshot.arch.clone(), k),
            info_row("CPU", snapshot.cpu_brand.clone(), k),
            info_row(
                "Frequency",
                if snapshot.cpu_frequency_mhz > 0 {
                    format!("{:.2} GHz", snapshot.cpu_frequency_mhz as f64 / 1000.0)
                } else {
                    "Dynamic".into()
                },
                k,
            ),
            info_row("GPU", snapshot.gpu_model.clone(), k),
            info_row(
                "GPU usage",
                snapshot
                    .gpu_usage
                    .map(|usage| format!("{usage:.0}%"))
                    .unwrap_or_else(|| "Unavailable".into()),
                k,
            ),
        ],
        k,
    );

    let os = section(
        "Operating system",
        vec![
            info_row("System", snapshot.os_name.clone(), k),
            info_row("Version", snapshot.os_version.clone(), k),
            info_row("Kernel", snapshot.kernel_version.clone(), k),
            info_row("Uptime", format_uptime(snapshot.uptime_secs), k),
            info_row(
                "Load average",
                format!(
                    "{:.2} · {:.2} · {:.2}",
                    snapshot.load_one, snapshot.load_five, snapshot.load_fifteen
                ),
                k,
            ),
        ],
        k,
    );

    let memory = section(
        "Memory pressure",
        vec![
            info_row(
                "Physical",
                format!(
                    "{} / {}",
                    format_bytes(snapshot.memory_used),
                    format_bytes(snapshot.memory_total)
                ),
                k,
            ),
            meter(memory_percent, theme::cyan(), k),
            info_row(
                "Swap",
                format!(
                    "{} / {}",
                    format_bytes(snapshot.swap_used),
                    format_bytes(snapshot.swap_total)
                ),
                k,
            ),
            meter(
                percent(snapshot.swap_used, snapshot.swap_total),
                theme::warning(),
                k,
            ),
        ],
        k,
    );

    let network = section(
        "Network activity",
        vec![
            info_row("Download", format_rate(snapshot.network_rx_rate), k),
            meter(
                (snapshot.network_rx_rate as f32 / 10_000_000.0).min(100.0),
                theme::accent_hot(),
                k,
            ),
            info_row("Upload", format_rate(snapshot.network_tx_rate), k),
            meter(
                (snapshot.network_tx_rate as f32 / 10_000_000.0).min(100.0),
                theme::cyan(),
                k,
            ),
            info_row("Received", format_bytes(snapshot.network_rx_total), k),
            info_row("Transmitted", format_bytes(snapshot.network_tx_total), k),
        ],
        k,
    );

    let cores = section("Core utilization", core_bars(snapshot, k), k);

    let graphics = section(
        "Graphics",
        vec![
            info_row("Vendor", snapshot.gpu_vendor.clone(), k),
            info_row("Model", snapshot.gpu_model.clone(), k),
            meter(gpu_usage, theme::violet(), k),
            info_row(
                "Utilization",
                snapshot
                    .gpu_usage
                    .map(|usage| format!("{usage:.0}%"))
                    .unwrap_or_else(|| "Not reported".into()),
                k,
            ),
        ],
        k,
    );

    let content = col()
        .w_full()
        .px(22.0)
        .py(18.0)
        .gap(14.0)
        .child(el().h(8.0))
        .child(header)
        .child(hero)
        .child(section_grid(vec![hardware, ports_section(snapshot, k), os]))
        .child(section_grid(vec![memory, network]))
        .child(section_grid(vec![cores, graphics]))
        .child(
            text("Native Rust · Rune GPU interface · live sysinfo telemetry")
                .font(k.ty.caption())
                .color(k.c.text_faint),
        );

    col().w_full().h_full().fill(k.c.page).child(
        col()
            .w_full()
            .h_full()
            .min_h(0.0)
            .scroll(ScrollSpec {
                stick_bottom: false,
            })
            .child(content),
    )
}
