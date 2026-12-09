#[cfg(not(all(windows, feature = "segredo-remote")))]
compile_error!("Use the Segredo Windows product profile for this package.");
mod remote_setup;
pub fn run() {
    remote_setup::run();
}