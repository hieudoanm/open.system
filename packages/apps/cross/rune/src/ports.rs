use std::process::Command;

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct HardwarePort {
    pub count: usize,
    pub connector: String,
    pub detail: String,
}

type CatalogSpec = (usize, &'static str, &'static str);

const fn tb3(count: usize) -> CatalogSpec {
    (count, "Thunderbolt 3 / USB4", "USB-C · 40 Gb/s")
}

const fn tb4(count: usize) -> CatalogSpec {
    (count, "Thunderbolt 4 / USB4", "USB-C · 40 Gb/s")
}

const fn tb5(count: usize) -> CatalogSpec {
    (count, "Thunderbolt 5 / USB4", "USB-C · 120 Gb/s")
}

const fn usb_c_10(count: usize) -> CatalogSpec {
    (count, "USB-C (USB 3)", "10 Gb/s")
}

const fn usb_a_5(count: usize) -> CatalogSpec {
    (count, "USB-A", "5 Gb/s")
}

const HDMI: CatalogSpec = (1, "HDMI", "display/audio");
const SDXC: CatalogSpec = (1, "SDXC card slot", "memory cards");
const MAGSAFE3: CatalogSpec = (1, "MagSafe 3", "charging");
const HEADPHONE: CatalogSpec = (1, "3.5 mm headphone jack", "analog audio");
const HEADPHONE_HIZ: CatalogSpec = (1, "3.5 mm headphone jack", "analog audio · high-Z");
const ETH1G: CatalogSpec = (1, "Ethernet", "1 GbE");
const ETH1G_CTO: CatalogSpec = (1, "Ethernet", "1 GbE · configure-to-order");
const ETH1G_OPT10G: CatalogSpec = (1, "Ethernet", "1 GbE or 10 GbE");
const ETH2P5G: CatalogSpec = (1, "Ethernet", "2.5 GbE");
const ETH2P5G_OPT10G: CatalogSpec = (1, "Ethernet", "2.5 GbE or 10 GbE");
const ETH10G: CatalogSpec = (1, "Ethernet", "10 GbE");
const ETH10GX2: CatalogSpec = (2, "Ethernet", "10 GbE per port");

pub fn inventory(model_identifier: &str) -> Vec<HardwarePort> {
    merge_inventory(catalog_specs(model_identifier), live_inventory())
}

fn catalog_specs(model_identifier: &str) -> Option<Vec<CatalogSpec>> {
    Some(match model_identifier {
        "Mac13,1" => vec![tb4(4), usb_c_10(2), usb_a_5(2), HDMI, ETH10G, HEADPHONE_HIZ],
        "Mac13,2" => vec![tb4(6), usb_a_5(2), HDMI, ETH10G, HEADPHONE_HIZ],
        "Mac14,10" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac14,12" => vec![tb4(4), usb_a_5(2), HDMI, ETH1G_OPT10G, HEADPHONE_HIZ],
        "Mac14,13" => vec![
            tb4(4),
            usb_c_10(2),
            usb_a_5(2),
            HDMI,
            SDXC,
            ETH10G,
            HEADPHONE_HIZ,
        ],
        "Mac14,14" => vec![tb4(6), usb_a_5(2), HDMI, SDXC, ETH10G, HEADPHONE_HIZ],
        "Mac14,15" => vec![tb3(2), MAGSAFE3, HEADPHONE_HIZ],
        "Mac14,2" => vec![tb3(2), MAGSAFE3, HEADPHONE_HIZ],
        "Mac14,3" => vec![tb4(2), usb_a_5(2), HDMI, ETH1G_OPT10G, HEADPHONE_HIZ],
        "Mac14,5" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac14,6" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac14,7" => vec![tb3(2), HEADPHONE_HIZ],
        "Mac14,8" => vec![tb4(8), usb_a_5(3), HDMI, ETH10GX2, HEADPHONE_HIZ],
        "Mac14,9" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac15,10" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac15,11" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac15,12" => vec![tb3(2), MAGSAFE3, HEADPHONE_HIZ],
        "Mac15,13" => vec![tb3(2), MAGSAFE3, HEADPHONE_HIZ],
        "Mac15,14" => vec![tb5(6), usb_a_5(2), HDMI, ETH10G, HEADPHONE_HIZ],
        "Mac15,3" => vec![tb3(2), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac15,4" => vec![tb3(2), ETH1G_CTO, HEADPHONE_HIZ],
        "Mac15,5" => vec![tb3(2), usb_c_10(2), ETH1G, HEADPHONE_HIZ],
        "Mac15,6" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac15,7" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac15,8" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac15,9" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac16,1" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac16,10" => vec![tb4(3), usb_c_10(2), HDMI, ETH1G_OPT10G, HEADPHONE_HIZ],
        "Mac16,11" => vec![tb5(3), usb_c_10(2), HDMI, ETH1G_OPT10G, HEADPHONE_HIZ],
        "Mac16,12" => vec![tb4(2), MAGSAFE3, HEADPHONE_HIZ],
        "Mac16,13" => vec![tb4(2), MAGSAFE3, HEADPHONE_HIZ],
        "Mac16,2" => vec![tb4(2), ETH1G_CTO, HEADPHONE_HIZ],
        "Mac16,3" => vec![tb4(4), ETH1G, HEADPHONE_HIZ],
        "Mac16,5" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac16,6" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac16,7" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac16,8" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac16,9" => vec![tb5(4), usb_c_10(2), usb_a_5(2), HDMI, ETH10G, HEADPHONE_HIZ],
        "Mac17,10" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac17,11" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac17,12" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac17,13" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac17,14" => vec![tb5(4), usb_c_10(2), usb_a_5(2), HDMI, ETH10G, HEADPHONE_HIZ],
        "Mac17,15" => vec![tb5(6), usb_a_5(2), HDMI, ETH10G, HEADPHONE_HIZ],
        "Mac17,16" => vec![tb5(3), usb_c_10(2), HDMI, ETH2P5G_OPT10G, HEADPHONE_HIZ],
        "Mac17,2" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac17,3" => vec![tb4(2), MAGSAFE3, HEADPHONE_HIZ],
        "Mac17,4" => vec![tb4(2), MAGSAFE3, HEADPHONE_HIZ],
        "Mac17,5" => vec![usb_c_10(2), HEADPHONE],
        "Mac17,6" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac17,7" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac17,8" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac17,9" => vec![tb5(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac18,1" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Mac18,2" => vec![ETH2P5G, HEADPHONE_HIZ],
        "Mac18,5" => vec![tb4(3), usb_c_10(2), HDMI, ETH2P5G_OPT10G, HEADPHONE_HIZ],
        "MacBookAir10,1" => vec![tb3(2), HEADPHONE],
        "MacBookPro17,1" => vec![tb3(2), HEADPHONE],
        "MacBookPro18,1" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "MacBookPro18,2" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "MacBookPro18,3" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "MacBookPro18,4" => vec![tb4(3), HDMI, SDXC, MAGSAFE3, HEADPHONE_HIZ],
        "Macmini9,1" => vec![tb3(2), usb_a_5(2), HDMI, ETH1G_OPT10G, HEADPHONE],
        "iMac21,1" => vec![tb3(2), usb_c_10(2), ETH1G, HEADPHONE],
        "iMac21,2" => vec![tb3(2), ETH1G_CTO, HEADPHONE],
        _ => return None,
    })
}

fn merge_inventory(
    catalog: Option<Vec<CatalogSpec>>,
    detected: Vec<HardwarePort>,
) -> Vec<HardwarePort> {
    let mut ports: Vec<HardwarePort> = catalog
        .unwrap_or_default()
        .iter()
        .map(|(count, connector, detail)| HardwarePort {
            count: *count,
            connector: (*connector).into(),
            detail: (*detail).into(),
        })
        .collect();
    let detected_ethernet = detected
        .iter()
        .any(|port| port_family(&port.connector) == "ethernet");
    ports.retain(|port| {
        port_family(&port.connector) != "ethernet"
            || !port.detail.contains("configure-to-order")
            || detected_ethernet
    });
    for probe in detected {
        if !ports
            .iter()
            .any(|port| port_family(&port.connector) == port_family(&probe.connector))
        {
            ports.push(probe);
        }
    }
    sort_ports(&mut ports);
    ports
}

fn live_inventory() -> Vec<HardwarePort> {
    live_inventory_macos()
}

#[cfg(target_os = "macos")]
fn live_inventory_macos() -> Vec<HardwarePort> {
    let mut ports = command_output("ioreg", &["-rc", "IOPort", "-w0"])
        .map(|text| parse_ioports(&text))
        .unwrap_or_default();
    if !ports
        .iter()
        .any(|port| port_family(&port.connector) == "hdmi")
    {
        let hdmi_count = service_count("AppleHDMIPortController");
        if hdmi_count > 0 {
            ports.push(HardwarePort {
                count: hdmi_count,
                connector: "HDMI".into(),
                detail: "display/audio".into(),
            });
        }
    }
    let sdxc_count = service_count("AppleSDXC");
    if sdxc_count > 0 {
        ports.push(HardwarePort {
            count: sdxc_count,
            connector: "SDXC card slot".into(),
            detail: "memory cards".into(),
        });
    }
    if service_count("AppleCS42L84Audio") > 0 {
        ports.push(HardwarePort {
            count: 1,
            connector: "3.5 mm headphone jack".into(),
            detail: "analog audio".into(),
        });
    }
    let ethernet_count = command_output("networksetup", &["-listallhardwareports"])
        .map(|text| builtin_ethernet_count(&text))
        .unwrap_or(0);
    if ethernet_count > 0 {
        ports.push(HardwarePort {
            count: ethernet_count,
            connector: "Ethernet".into(),
            detail: "RJ45".into(),
        });
    }
    consolidate_ports(ports)
}

#[cfg(not(target_os = "macos"))]
fn live_inventory_macos() -> Vec<HardwarePort> {
    Vec::new()
}

fn command_output(program: &str, args: &[&str]) -> Option<String> {
    let output = Command::new(program).args(args).output().ok()?;
    output
        .status
        .success()
        .then(|| String::from_utf8_lossy(&output.stdout).to_string())
}

#[cfg(target_os = "macos")]
fn service_count(class: &str) -> usize {
    command_output("ioreg", &["-rc", class, "-w0"])
        .map(|text| text.lines().filter(|line| line.starts_with("+-o ")).count())
        .unwrap_or(0)
}

fn parse_ioports(text: &str) -> Vec<HardwarePort> {
    let mut ports = Vec::new();
    let mut block = String::new();
    let mut active = false;
    for line in text.lines() {
        if line.starts_with("+-o ") {
            if active {
                if let Some(port) = parse_ioport_block(&block) {
                    ports.push(port);
                }
                block.clear();
            }
            active = true;
        }
        if active {
            block.push_str(line);
            block.push('\n');
        }
    }
    if active {
        if let Some(port) = parse_ioport_block(&block) {
            ports.push(port);
        }
    }
    consolidate_ports(ports)
}

fn parse_ioport_block(block: &str) -> Option<HardwarePort> {
    let description = string_property(block, "PortDescription")
        .or_else(|| string_property(block, "Description"))?;
    if !description.starts_with("Port-") {
        return None;
    }
    let inferred = description
        .strip_prefix("Port-")?
        .split('@')
        .next()
        .unwrap_or_default();
    let port_type =
        string_property(block, "PortTypeDescription").unwrap_or_else(|| inferred.into());
    let transports = string_array_property(block, "TransportsSupported");
    let (connector, detail) = match port_type.as_str() {
        "USB-C" if transports.iter().any(|transport| transport == "CIO") => {
            ("Thunderbolt / USB4", "USB-C")
        }
        "USB-C" => ("USB-C", ""),
        "USB-A" => ("USB-A", ""),
        "HDMI" => ("HDMI", "display/audio"),
        port_type if port_type.starts_with("MagSafe") => (
            if port_type == "MagSafe 3" {
                "MagSafe 3"
            } else {
                port_type
            },
            "charging",
        ),
        other => (other, ""),
    };
    Some(HardwarePort {
        count: 1,
        connector: connector.into(),
        detail: detail.into(),
    })
}

fn property_text(line: &str) -> &str {
    let trimmed = line.trim();
    trimmed.strip_prefix('|').map(str::trim).unwrap_or(trimmed)
}

fn string_property(block: &str, key: &str) -> Option<String> {
    let prefix = format!("\"{key}\" = \"");
    block.lines().find_map(|line| {
        let value = property_text(line).strip_prefix(&prefix)?;
        value
            .strip_suffix('"')
            .map(str::to_string)
            .or_else(|| value.split('"').next().map(str::to_string))
    })
}

fn string_array_property(block: &str, key: &str) -> Vec<String> {
    let prefix = format!("\"{key}\" = (");
    let Some(line) = block
        .lines()
        .map(property_text)
        .find(|line| line.starts_with(&prefix))
    else {
        return Vec::new();
    };
    line.trim_start_matches(&prefix)
        .trim_end_matches(')')
        .split(',')
        .map(|value| value.trim().trim_matches('"').to_string())
        .filter(|value| !value.is_empty())
        .collect()
}

fn consolidate_ports(ports: Vec<HardwarePort>) -> Vec<HardwarePort> {
    let mut merged: Vec<HardwarePort> = Vec::new();
    for port in ports {
        if let Some(existing) = merged
            .iter_mut()
            .find(|existing| existing.connector == port.connector && existing.detail == port.detail)
        {
            existing.count += port.count;
        } else {
            merged.push(port);
        }
    }
    sort_ports(&mut merged);
    merged
}

fn builtin_ethernet_count(text: &str) -> usize {
    text.lines()
        .filter_map(|line| line.trim().strip_prefix("Hardware Port: "))
        .filter(|name| {
            let name = name.to_ascii_lowercase();
            (name == "ethernet" || name.starts_with("ethernet ") || name.ends_with(" ethernet"))
                && !name.contains("adapter")
                && !name.contains("bridge")
        })
        .count()
}

fn port_family(connector: &str) -> &'static str {
    let lower = connector.to_ascii_lowercase();
    if lower.contains("thunderbolt") || lower.starts_with("usb-c") {
        "usb-c"
    } else if lower.starts_with("usb-a") {
        "usb-a"
    } else if lower.starts_with("hdmi") {
        "hdmi"
    } else if lower.starts_with("sdxc") {
        "sdxc"
    } else if lower.starts_with("ethernet") {
        "ethernet"
    } else if lower.starts_with("magsafe") {
        "magsafe"
    } else if lower.contains("headphone") {
        "headphone"
    } else {
        "other"
    }
}

fn port_order(connector: &str) -> usize {
    match port_family(connector) {
        "usb-c" => 0,
        "usb-a" => 1,
        "hdmi" => 2,
        "sdxc" => 3,
        "ethernet" => 4,
        "magsafe" => 5,
        "headphone" => 6,
        _ => 7,
    }
}

fn sort_ports(ports: &mut [HardwarePort]) {
    ports.sort_by(|left, right| {
        port_order(&left.connector)
            .cmp(&port_order(&right.connector))
            .then_with(|| left.connector.cmp(&right.connector))
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_usb_c_ports_and_thunderbolt_transport() {
        let text = r#"+-o Port-USB-C@1  <class AppleTCControllerType10>
  | {
  |   "PortTypeDescription" = "USB-C"
  |   "PortDescription" = "Port-USB-C@1"
  |   "TransportsSupported" = ("CC","USB2","USB3","CIO","DisplayPort")
  | }
+-o Port-USB-C@2  <class AppleTCControllerType10>
  | {
  |   "PortTypeDescription" = "USB-C"
  |   "PortDescription" = "Port-USB-C@2"
  |   "TransportsSupported" = ("CC","USB2","USB3","CIO","DisplayPort")
  | }
"#;
        let ports = parse_ioports(text);
        assert_eq!(ports.len(), 1);
        assert_eq!(ports[0].count, 2);
        assert_eq!(ports[0].connector, "Thunderbolt / USB4");
    }

    #[test]
    fn parses_other_ioport_connector_types() {
        let text = r#"+-o Port-USB-A@1  <class IOPort>
  "PortTypeDescription" = "USB-A"
  "PortDescription" = "Port-USB-A@1"
+-o Port-HDMI@1  <class AppleHDMIPortController>
  "PortTypeDescription" = "HDMI"
  "PortDescription" = "Port-HDMI@1"
+-o Port-MagSafe 3@1  <class AppleHPMInterfaceType11>
  "PortTypeDescription" = "MagSafe 3"
  "PortDescription" = "Port-MagSafe 3@1"
"#;
        let ports = parse_ioports(text);
        assert_eq!(
            ports
                .iter()
                .map(|port| port.connector.as_str())
                .collect::<Vec<_>>(),
            vec!["USB-A", "HDMI", "MagSafe 3"]
        );
    }

    #[test]
    fn catalog_takes_precedence_over_duplicate_live_usb_c_ports() {
        let detected = vec![HardwarePort {
            count: 2,
            connector: "Thunderbolt / USB4".into(),
            detail: "USB-C".into(),
        }];
        let merged = merge_inventory(catalog_specs("Mac14,7"), detected);
        assert_eq!(merged.len(), 2);
        assert_eq!(merged[0].connector, "Thunderbolt 3 / USB4");
        assert_eq!(merged[0].count, 2);
        assert_eq!(merged[1].connector, "3.5 mm headphone jack");
    }

    #[test]
    fn live_ports_fill_unknown_models() {
        let detected = vec![
            HardwarePort {
                count: 2,
                connector: "Thunderbolt / USB4".into(),
                detail: "USB-C".into(),
            },
            HardwarePort {
                count: 1,
                connector: "3.5 mm headphone jack".into(),
                detail: "analog audio".into(),
            },
        ];
        let merged = merge_inventory(None, detected);
        assert_eq!(merged.len(), 2);
        assert_eq!(merged[0].connector, "Thunderbolt / USB4");
        assert_eq!(merged[1].connector, "3.5 mm headphone jack");
    }

    #[test]
    fn configure_to_order_ethernet_requires_live_builtin_ethernet() {
        let without = merge_inventory(catalog_specs("iMac21,2"), Vec::new());
        assert!(!without
            .iter()
            .any(|port| port_family(&port.connector) == "ethernet"));
        let with = merge_inventory(
            catalog_specs("iMac21,2"),
            vec![HardwarePort {
                count: 1,
                connector: "Ethernet".into(),
                detail: "RJ45".into(),
            }],
        );
        assert!(with
            .iter()
            .any(|port| port_family(&port.connector) == "ethernet"));
    }

    #[test]
    fn detects_builtin_ethernet_without_counting_adapters_or_bridges() {
        let text = "Hardware Port: Ethernet Adapter (en3)\n\
                    Hardware Port: Thunderbolt Bridge\n\
                    Hardware Port: Ethernet\n\
                    Hardware Port: Wi-Fi\n";
        assert_eq!(builtin_ethernet_count(text), 1);
    }
}
