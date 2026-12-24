(() => {
    function init() {
      document.querySelectorAll(".leasing:not([data-ready])").forEach((root) => {
        root.dataset.ready = "true";
        const prices = JSON.parse(root.querySelector(".leasing-prices").textContent);
        const interestRate = Math.max(0, Number(root.dataset.rate.replace(",", ".")) || 0);
        const money = new Intl.NumberFormat(root.dataset.locale, {
          style: "currency", currency: root.dataset.currency,
        });
        const field = (name) => root.querySelectorAll(`[data-field="${name}"] input`);
        let variant = root.dataset.variant;
  
        // Keeps a value between its minimum, its configured maximum and a limit
        function set(name, value, limit = Infinity) {
          const [range, number] = field(name);
          const max = Math.max(0, Math.floor(Math.min(Number(range.max), limit)));
          const clean = Math.min(Math.max(Math.round(Number(value)) || 0, Number(range.min)), max);
          range.value = number.value = clean;
          return clean;
        }
  
        function update() {
          const price = prices[variant] / 100;
          const deposit = set("deposit", field("deposit")[0].value, price);
          const remaining = set("remaining", field("remaining")[0].value, price - deposit);
          const months = set("months", field("months")[0].value);
  
          const base = Math.max(0, price - deposit - remaining);
          const rate = base / months + (base * interestRate) / 12;
  
          root.querySelector(".leasing-price").textContent = money.format(price);
          root.querySelector(".leasing-result").textContent = money.format(Math.max(0, rate));
        }
  
        root.querySelectorAll("fieldset input").forEach((input) => {
          input.addEventListener(input.type === "range" ? "input" : "change", () => {
            set(input.closest("fieldset").dataset.field, input.value);
            update();
          });
        });
  
        // Follow the selected variant, which the theme puts in the URL
        setInterval(() => {
          const selected = new URLSearchParams(location.search).get("variant");
          if (selected && selected !== variant && selected in prices) {
            variant = selected;
            update();
          }
        }, 500);
  
        update();
      });
    }
  
    init();
    document.addEventListener("shopify:section:load", init);
  })();