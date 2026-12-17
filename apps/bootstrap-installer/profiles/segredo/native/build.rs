fn main() {
    let windows = tauri_build::WindowsAttributes::new()
        .app_manifest(include_str!("segredo-setup.manifest"));
    let attrs = tauri_build::Attributes::new().windows_attributes(windows);
    tauri_build::try_build(attrs).expect("Segredo Setup manifest");
}