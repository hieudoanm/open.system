use std::path::Path;
use std::process::Command;
use std::sync::OnceLock;
use std::time::{Duration, Instant};

use sysinfo::{Disks, Gpus, Networks, System};

use crate::ports::HardwarePort;

#[derive(Clone, Debug)]
pub struct Snapshot {
    pub host_name: String,
    pub model: String,
    pub os_name: String,
    pub os_version: String,
    pub kernel_version: String,
    pub arch: String,
    pub uptime_secs: u64,
    pub cpu_brand: String,
    pub cpu_usage: f32,
    pub cpu_frequency_mhz: u64,
    pub physical_cores: usize,
    pub logical_cores: usize,
    pub core_usages: Vec<(String, f32)>,
    pub load_one: f64,
    pub load_five: f64,
    pub load_fifteen: f64,
    pub memory_used: u64,
    pub memory_total: u64,
    pub swap_used: u64,
    pub swap_total: u64,
    pub gpu_vendor: String,
    pub gpu_model: String,
    pub gpu_usage: Option<f32>,
    pub disk_name: String,
    pub disk_fs: String,
    pub disk_used: u64,
    pub disk_total: u64,
    pub network_rx_rate: u64,
    pub network_tx_rate: u64,
    pub network_rx_total: u64,
    pub network_tx_total: u64,
    pub ports: Vec<HardwarePort>,
    pub battery_percent: Option<f32>,
    pub battery_state: Option<String>,
    pub sampled_at: Instant,
}

impl Default for Snapshot {
    fn default() -> Self {
        Self {
            host_name: "Unknown host".into(),
            model: "Mac".into(),
            os_name: "macOS".into(),
            os_version: "Unknown".into(),
            kernel_version: "Unknown".into(),
            arch: std::env::consts::ARCH.into(),
            uptime_secs: 0,
            cpu_brand: "Unknown CPU".into(),
            cpu_usage: 0.0,
            cpu_frequency_mhz: 0,
            physical_cores: 0,
            logical_cores: 0,
            core_usages: Vec::new(),
            load_one: 0.0,
            load_five: 0.0,
            load_fifteen: 0.0,
            memory_used: 0,
            memory_total: 0,
            swap_used: 0,
            swap_total: 0,
            gpu_vendor: "Unknown".into(),
            gpu_model: "Integrated GPU".into(),
            gpu_usage: None,
            disk_name: "Macintosh HD".into(),
            disk_fs: "APFS".into(),
            disk_used: 0,
            disk_total: 0,
            network_rx_rate: 0,
            network_tx_rate: 0,
            network_rx_total: 0,
            network_tx_total: 0,
            ports: Vec::new(),
            battery_percent: None,
            battery_state: None,
            sampled_at: Instant::now(),
        }
    }
}

impl Snapshot {
    /// Canned system stats for e2e/screenshots (`OPEN_SYSTEM_MOCK=1`) —
    /// no real host name, hardware or usage figures.
    pub fn mock() -> Self {
        Self {
            host_name: "mock-studio".into(),
            model: "MacBook Pro".into(),
            os_name: "macOS".into(),
            os_version: "macOS 26.2".into(),
            kernel_version: "25.2.0".into(),
            arch: "arm64".into(),
            cpu_brand: "Apple M4 Pro".into(),
            cpu_usage: 42.0,
            cpu_frequency_mhz: 4_200,
            physical_cores: 12,
            logical_cores: 12,
            core_usages: (1..=12)
                .map(|index| (format!("Core {index}"), index as f32 * 4.0))
                .collect(),
            load_one: 3.2,
            load_five: 2.8,
            load_fifteen: 2.4,
            memory_used: 18 * 1024 * 1024 * 1024,
            memory_total: 24 * 1024 * 1024 * 1024,
            swap_used: 0,
            swap_total: 1024 * 1024 * 1024,
            gpu_vendor: "Apple".into(),
            gpu_model: "Apple M4 Pro".into(),
            gpu_usage: Some(31.0),
            disk_name: "MockDisk".into(),
            disk_fs: "APFS".into(),
            disk_used: 420 * 1024 * 1024 * 1024,
            disk_total: 1024 * 1024 * 1024 * 1024,
            network_rx_rate: 1_200_000,
            network_tx_rate: 300_000,
            network_rx_total: 120 * 1024 * 1024 * 1024,
            network_tx_total: 40 * 1024 * 1024 * 1024,
            ports: vec![
                HardwarePort {
                    count: 3,
                    connector: "Thunderbolt 5 / USB4".into(),
                    detail: "USB-C · 120 Gb/s".into(),
                },
                HardwarePort {
                    count: 1,
                    connector: "HDMI".into(),
                    detail: "display/audio".into(),
                },
                HardwarePort {
                    count: 1,
                    connector: "SDXC card slot".into(),
                    detail: "memory cards".into(),
                },
                HardwarePort {
                    count: 1,
                    connector: "MagSafe 3".into(),
                    detail: "charging".into(),
                },
                HardwarePort {
                    count: 1,
                    connector: "3.5 mm headphone jack".into(),
                    detail: "analog audio · high-Z".into(),
                },
            ],
            battery_percent: Some(86.0),
            battery_state: Some("charging".into()),
            uptime_secs: 90_000,
            sampled_at: Instant::now(),
        }
    }
}

pub struct Monitor {
    system: System,
    networks: Option<Networks>,
    gpus: Option<Gpus>,
    last_battery_probe: Option<Instant>,
    battery: (Option<f32>, Option<String>),
    ports: Vec<HardwarePort>,
}

impl Monitor {
    pub fn new() -> Option<Self> {
        let mut system = System::new_all().ok()?;
        system.refresh_cpu_all();
        system.refresh_memory();
        let networks = Networks::new_with_refreshed_list().ok();
        let gpus = Gpus::new_with_refreshed_list().ok();
        let ports = crate::ports::inventory(&probe_model_identifier());
        Some(Self {
            system,
            networks,
            gpus,
            last_battery_probe: None,
            battery: (None, None),
            ports,
        })
    }

    pub fn sample(&mut self) -> Snapshot {
        self.system.refresh_cpu_usage();
        self.system.refresh_cpu_frequency();
        self.system.refresh_memory();
        if let Some(networks) = &mut self.networks {
            networks.refresh(false);
        }
        if let Some(gpus) = &mut self.gpus {
            gpus.refresh(false);
        }
        if self
            .last_battery_probe
            .is_none_or(|at| at.elapsed() >= Duration::from_secs(10))
        {
            self.battery = battery_probe();
            self.last_battery_probe = Some(Instant::now());
        }

        let cpus = self.system.cpus();
        let cpu_brand = cpus
            .first()
            .map(|cpu| cpu.brand().trim().to_string())
            .filter(|brand| !brand.is_empty())
            .unwrap_or_else(|| "Apple Silicon".into());
        let cpu_frequency_mhz = cpus.iter().map(|cpu| cpu.frequency()).max().unwrap_or(0);
        let core_usages = cpus
            .iter()
            .enumerate()
            .map(|(index, cpu)| (format!("Core {}", index + 1), cpu.usage()))
            .collect();
        let load = System::load_average().ok();
        let disk = Disks::new_with_refreshed_list().ok().and_then(|disks| {
            disks
                .iter()
                .find(|disk| disk.mount_point() == Path::new("/"))
                .or_else(|| disks.iter().next())
                .map(|disk| {
                    (
                        disk.name().to_string_lossy().into_owned(),
                        disk.file_system().to_string_lossy().into_owned(),
                        disk.total_space().saturating_sub(disk.available_space()),
                        disk.total_space(),
                    )
                })
        });
        let (network_rx_rate, network_tx_rate, network_rx_total, network_tx_total) = self
            .networks
            .as_ref()
            .map(|networks| {
                networks
                    .iter()
                    .fold((0u64, 0u64, 0u64, 0u64), |acc, (_, data)| {
                        (
                            acc.0.saturating_add(data.received()),
                            acc.1.saturating_add(data.transmitted()),
                            acc.2.saturating_add(data.total_received()),
                            acc.3.saturating_add(data.total_transmitted()),
                        )
                    })
            })
            .unwrap_or((0, 0, 0, 0));
        let gpu = self.gpus.as_ref().and_then(|gpus| gpus.iter().next());

        Snapshot {
            host_name: System::host_name().unwrap_or_else(|_| "Unknown host".into()),
            model: cached_model_name(),
            os_name: System::name().unwrap_or_else(|_| "macOS".into()),
            os_version: System::long_os_version().unwrap_or_else(|_| "Unknown".into()),
            kernel_version: System::kernel_version().unwrap_or_else(|_| "Unknown".into()),
            arch: System::cpu_arch(),
            uptime_secs: System::uptime().unwrap_or(0),
            cpu_brand,
            cpu_usage: self.system.global_cpu_usage(),
            cpu_frequency_mhz,
            physical_cores: System::physical_core_count().unwrap_or(0),
            logical_cores: cpus.len(),
            core_usages,
            load_one: load.as_ref().map(|load| load.one).unwrap_or(0.0),
            load_five: load.as_ref().map(|load| load.five).unwrap_or(0.0),
            load_fifteen: load.as_ref().map(|load| load.fifteen).unwrap_or(0.0),
            memory_used: self.system.used_memory(),
            memory_total: self.system.total_memory(),
            swap_used: self.system.used_swap(),
            swap_total: self.system.total_swap(),
            gpu_vendor: gpu
                .and_then(|gpu| gpu.vendor())
                .unwrap_or("Apple")
                .to_string(),
            gpu_model: gpu
                .and_then(|gpu| gpu.model())
                .unwrap_or("Integrated GPU")
                .to_string(),
            gpu_usage: gpu.and_then(|gpu| gpu.usage()),
            disk_name: disk
                .as_ref()
                .map(|disk| disk.0.clone())
                .unwrap_or_else(|| "Macintosh HD".into()),
            disk_fs: disk
                .as_ref()
                .map(|disk| disk.1.clone())
                .unwrap_or_else(|| "APFS".into()),
            disk_used: disk.as_ref().map(|disk| disk.2).unwrap_or(0),
            disk_total: disk.as_ref().map(|disk| disk.3).unwrap_or(0),
            network_rx_rate,
            network_tx_rate,
            network_rx_total,
            network_tx_total,
            ports: self.ports.clone(),
            battery_percent: self.battery.0,
            battery_state: self.battery.1.clone(),
            sampled_at: Instant::now(),
        }
    }
}

fn command_output(program: &str, args: &[&str]) -> Option<String> {
    let output = Command::new(program).args(args).output().ok()?;
    output
        .status
        .success()
        .then(|| String::from_utf8_lossy(&output.stdout).trim().to_string())
}

#[cfg(target_os = "macos")]
fn probe_model_identifier() -> String {
    command_output("sysctl", &["-n", "hw.model"]).unwrap_or_default()
}

#[cfg(not(target_os = "macos"))]
fn probe_model_identifier() -> String {
    String::new()
}

#[cfg(target_os = "macos")]
fn probe_model_name() -> String {
    let profiler = command_output("system_profiler", &["SPHardwareDataType"]).and_then(|text| {
        text.lines().find_map(|line| {
            line.trim()
                .strip_prefix("Model Name:")
                .map(str::trim)
                .map(str::to_string)
        })
    });
    profiler
        .or_else(|| command_output("sysctl", &["-n", "hw.model"]))
        .filter(|model| !model.is_empty())
        .unwrap_or_else(|| "Mac".into())
}

#[cfg(not(target_os = "macos"))]
fn probe_model_name() -> String {
    System::name().unwrap_or_else(|_| "Computer".into())
}

fn cached_model_name() -> String {
    static MODEL: OnceLock<String> = OnceLock::new();
    MODEL.get_or_init(probe_model_name).clone()
}

#[cfg(target_os = "macos")]
fn battery_probe() -> (Option<f32>, Option<String>) {
    let Some(text) = command_output("pmset", &["-g", "batt"]) else {
        return (None, None);
    };
    let mut percent = None;
    let mut state = None;
    for line in text.lines() {
        if !line.contains("Battery") && !line.contains("battery") {
            continue;
        }
        percent = line.split(';').next().and_then(|head| {
            head.split_whitespace()
                .find_map(|part| part.strip_suffix('%').and_then(|n| n.parse::<f32>().ok()))
        });
        for word in ["charging", "discharging", "charged", "finishing charge"] {
            if line.contains(word) {
                state = Some(word.to_string());
                break;
            }
        }
    }
    if state.is_none() && text.contains("AC Power") {
        state = Some("on AC power".into());
    }
    (percent, state)
}

#[cfg(not(target_os = "macos"))]
fn battery_probe() -> (Option<f32>, Option<String>) {
    (None, None)
}

pub fn format_bytes(bytes: u64) -> String {
    const UNITS: [&str; 6] = ["B", "KB", "MB", "GB", "TB", "PB"];
    let mut value = bytes as f64;
    let mut unit = 0;
    while value >= 1024.0 && unit < UNITS.len() - 1 {
        value /= 1024.0;
        unit += 1;
    }
    if unit == 0 || value >= 100.0 {
        format!("{value:.0} {}", UNITS[unit])
    } else {
        format!("{value:.1} {}", UNITS[unit])
    }
}

pub fn format_rate(bytes_per_second: u64) -> String {
    format!("{}/s", format_bytes(bytes_per_second))
}

pub fn format_uptime(seconds: u64) -> String {
    let days = seconds / 86_400;
    let hours = (seconds % 86_400) / 3_600;
    let minutes = (seconds % 3_600) / 60;
    if days > 0 {
        format!("{days}d {hours}h")
    } else if hours > 0 {
        format!("{hours}h {minutes}m")
    } else {
        format!("{minutes}m")
    }
}

pub fn percent(used: u64, total: u64) -> f32 {
    if total == 0 {
        0.0
    } else {
        (used as f32 / total as f32 * 100.0).clamp(0.0, 100.0)
    }
}
