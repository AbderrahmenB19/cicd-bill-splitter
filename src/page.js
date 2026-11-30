// The single HTML page served at "/". It calls /split and shows the shares.
module.exports = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Bill Splitter</title>
  <style>
    body { font: 16px/1.5 system-ui, sans-serif; max-width: 420px; margin: 2rem auto; padding: 0 1rem; }
    label { display: block; margin-top: 0.75rem; }
    input { width: 100%; padding: 0.4rem; font: inherit; box-sizing: border-box; }
    button { margin-top: 1rem; padding: 0.5rem 1rem; font: inherit; }
    #result li { margin: 0.25rem 0; }
    #error { color: #b00020; }
  </style>
</head>
<body>
  <h1>Bill Splitter</h1>
  <form id="split-form">
    <label>Bill total <input name="total" type="number" step="0.01" min="0.01" required></label>
    <label>Number of people <input name="people" type="number" step="1" min="1" required></label>
    <label>Tip (%) <input name="tip" type="number" step="0.5" min="0" value="0"></label>
    <button type="submit">Split</button>
  </form>
  <p id="error"></p>
  <ul id="result"></ul>
  <script>
    document.getElementById('split-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = new FormData(event.target);
      const params = new URLSearchParams({
        total: form.get('total'),
        people: form.get('people'),
        tip: form.get('tip'),
      });
      const error = document.getElementById('error');
      const result = document.getElementById('result');
      error.textContent = '';
      result.innerHTML = '';
      const res = await fetch('/split?' + params);
      const data = await res.json();
      if (!res.ok) {
        error.textContent = data.error;
        return;
      }
      for (const cents of data.sharesCents) {
        const item = document.createElement('li');
        item.textContent = (cents / 100).toFixed(2);
        result.appendChild(item);
      }
    });
  </script>
</body>
</html>
`;
