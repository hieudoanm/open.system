use std::time::{Duration, Instant};

use rune::Tx;

use crate::data::{Monitor, Snapshot};

pub struct State {
    pub snapshot: Snapshot,
    monitor: Option<Monitor>,
    last_sample: Instant,
}

impl Default for State {
    fn default() -> Self {
        Self::new()
    }
}

impl State {
    pub fn new() -> Self {
        let mut monitor = Monitor::new();
        let snapshot = monitor
            .as_mut()
            .map(|monitor| monitor.sample())
            .unwrap_or_default();
        Self {
            snapshot,
            monitor,
            last_sample: Instant::now(),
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
        }
    }
}
