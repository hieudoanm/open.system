use open_system_rune::state::State;
use open_system_rune::{theme, view};
use rune::{App, AppSpec, Cx, El};

fn poll(state: &mut State, _time: f64, tx: &mut rune::Tx) -> bool {
    state.poll(tx)
}

fn view_fn(state: &State, cx: &mut Cx<State>) -> El {
    let kit = theme::linear_kit(state.theme.effective(cx.system_dark()));
    view::view(state, &kit)
}

fn main() {
    let spec = AppSpec {
        poll: Some(poll),
        min_size: Some((980.0, 640.0)),
        ..AppSpec::without_init("OpenSystem", (1220.0, 780.0), view_fn)
    };
    App::new(spec).init(State::new).run();
}
