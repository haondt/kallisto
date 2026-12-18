export const reset = `
div, span, applet, object, iframe,
h1, h2, h3, h4, h5, h6, p, blockquote, pre,
a, abbr, acronym, address, big, cite, code,
del, dfn, em, img, ins, kbd, q, s, samp,
small, strike, strong, sub, sup, tt, var,
b, u, i, center,
dl, dt, dd, ol, ul, li,
fieldset, form, label, legend,
table, caption, tbody, tfoot, thead, tr, th, td,
article, aside, canvas, details, embed,
figure, figcaption, footer, header, hgroup, details,
dialog, menu, nav, output, ruby, section, summary,
time, mark, audio, video, button, textarea {
  background: transparent;
  border: 0;
  font-size: 100%;
  margin: 0;
  outline: 0;
  font: inherit;
  padding: 0;
  vertical-align: baseline;
  text-decoration: none;
  box-sizing: border-box;
}

ol, ul { list-style: none; }

blockquote, q { quotes: none; }

blockquote:before, blockquote:after,
q:before, q:after {
  content: '';
  content: none;
}

:focus { outline: 0; }

table {
  border-collapse: collapse;
  border-spacing: 0;
}

input {
  appearance: none;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

a,
button,
dialog,
input,
select,
textarea {
    color: inherit;
}

*,
*::before,
*::after {
    box-sizing: inherit;
}
`;
