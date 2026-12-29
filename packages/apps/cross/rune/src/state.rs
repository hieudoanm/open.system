use std::time::{Duration, Instant};

use rune::Tx;

use crate::data::{Monitor, Snapshot};

pub struct State {
    pub snapshot: Snapshot,
    monitor: Option<Monitor>,
    last_sample: Instant,
    /// Light/dark override; `System` follows the OS appearance.
    pub theme: ThemeMode,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ThemeMode {
    System,
    Light,
    Dark,
}

impl ThemeMode {
    /// `RUNE_THEME=light|dark|system` overrides the OS appearance (used by e2e).
    pub fn from_env() -> Self {
        match std::env::var("RUNE_THEME").as_deref() {
            Ok("light") => Self::Light,
            Ok("dark") => Self::Dark,
            _ => Self::System,
        }
    }

    pub fn effective(self, system_dark: bool) -> bool {
        match self {
            Self::System => system_dark,
            Self::Light => false,
            Self::Dark => true,
        }
    }

    pub fn cycle(self) -> Self {
        match self {
            Self::System => Self::Light,
            Self::Light => Self::Dark,
            Self::Dark => Self::System,
        }
    }

    pub fn label(self) -> &'static str {
        match self {
            Self::System => "Auto",
            Self::Light => "Light",
            Self::Dark => "Dark",
        }
    }
}

impl Default for State {
    fn default() -> Self {
        Self::new()
    }
}

impl State {
    pub fn new() -> Self {
        // `OPEN_SYSTEM_MOCK=1` renders canned stats — e2e/screenshots never
        // expose real host hardware or usage data.
        if std::env::var_os("OPEN_SYSTEM_MOCK").is_some() {
            return Self::with_snapshot(Snapshot::mock());
        }
        let mut monitor = Monitor::new();
        let snapshot = monitor
            .as_mut()
            .map(|monitor| monitor.sample())
            .unwrap_or_default();
        Self {
            snapshot,
            monitor,
            last_sample: Instant::now(),
            theme: ThemeMode::from_env(),
        }
    }

    pub fn sample_now(&mut self) {
        if let Some(monitor) = &mut self.monitor {
            self.snapshot = monitor.sample();
            self.last_sample = Instant::now();
        }
    }

    pub fn poll(&mut self, tx: &mut Tx) -> bool {
        tx.wake_after(Duration::from_secs(1));
        if self.last_sample.elapsed() >= Duration::from_secs(1) {
            self.sample_now();
            return true;
        }
        false
    }

    pub fn with_snapshot(snapshot: Snapshot) -> Self {
        Self {
            snapshot,
            monitor: None,
            last_sample: Instant::now(),
            theme: ThemeMode::from_env(),
        }
    }
}
