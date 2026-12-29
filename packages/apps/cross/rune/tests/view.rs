use open_system_rune::data::{format_bytes, format_rate, format_uptime, percent, Snapshot};
use open_system_rune::ports::HardwarePort;
use open_system_rune::state::State;
use open_system_rune::{theme, view};

fn fixture() -> Snapshot {
    Snapshot {
        host_name: "studio-mac".into(),
        model: "MacBook Pro".into(),
        os_version: "macOS 26.2".into(),
        kernel_version: "25.2.0".into(),
        cpu_brand: "Apple M4 Pro".into(),
        cpu_usage: 42.0,
        physical_cores: 12,
        logical_cores: 12,
        core_usages: (1..=12)
            .map(|index| (format!("Core {index}"), index as f32 * 4.0))
            .collect(),
        memory_used: 18 * 1024 * 1024 * 1024,
        memory_total: 24 * 1024 * 1024 * 1024,
        disk_used: 420 * 1024 * 1024 * 1024,
        disk_total: 1024 * 1024 * 1024 * 1024,
        ports: vec![HardwarePort {
            count: 2,
            connector: "Thunderbolt 4 / USB4".into(),
            detail: "USB-C · 40 Gb/s".into(),
        }],
        battery_percent: Some(86.0),
        battery_state: Some("charging".into()),
        gpu_usage: Some(31.0),
        ..Snapshot::default()
    }
}

#[test]
fn formatters_are_compact() {
    assert_eq!(format_bytes(0), "0 B");
    assert_eq!(format_bytes(1536), "1.5 KB");
    assert_eq!(format_rate(2048), "2.0 KB/s");
    assert_eq!(format_uptime(90), "1m");
    assert_eq!(format_uptime(3_900), "1h 5m");
    assert_eq!(format_uptime(90_000), "1d 1h");
    assert_eq!(percent(1, 4), 25.0);
    assert_eq!(percent(1, 0), 0.0);
}

#[test]
fn kits_build_for_both_modes() {
    let _dark = theme::linear_kit(true);
    let _light = theme::linear_kit(false);
}

#[test]
fn view_tree_builds_in_both_modes() {
    let state = State::with_snapshot(fixture());
    for dark in [true, false] {
        let kit = theme::linear_kit(dark);
        let _tree = view::view(&state, &kit);
    }
}
