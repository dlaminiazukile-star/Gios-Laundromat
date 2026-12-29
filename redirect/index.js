export default {
  fetch(request) {
    const url = new URL(request.url);
    return Response.redirect(`https://gioslaundromat.shop${url.pathname}${url.search}`, 301);
  },
};
