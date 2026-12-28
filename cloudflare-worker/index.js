// GitHub'dan Pages'e yayımlanan aynı statik dosyaları ikinci adreste sun.
export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    const source = new URL("https://karetoplam.pages.dev/");
    const { pathname } = new URL(request.url);
    source.pathname = pathname === "/index.html" ? "/" : pathname;
    return fetch(source, { method: request.method, redirect: "follow" });
  }
};
