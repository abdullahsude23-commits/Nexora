
    const manifestData = {
      name: "NEXORA SYRIA", short_name: "NEXORA", start_url: ".", display: "standalone",
      background_color: "#071B22", theme_color: "#E58B5B",
      icons: [{ src: "https://cdn-icons-png.flaticon.com/512/3260/3260838.png", sizes: "512x512", type: "image/png" }]
    };
    document.getElementById('manifest-link').href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(manifestData));
  