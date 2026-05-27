
interface ExchangeRateResponse {
  result: string;
  conversion_rate: number;
  base_code: string;
  target_code: string;
}


const dropdowns = document.querySelectorAll<HTMLSelectElement>(".dropdown select");
const btn = document.querySelector<HTMLButtonElement>("form button")!;
const fromCurr = document.querySelector<HTMLSelectElement>(".from select")!;
const toCurr = document.querySelector<HTMLSelectElement>(".to select")!;
const msg = document.querySelector<HTMLElement>(".msg")!;

for (const select of dropdowns) {
  for (const currCode in countryList) {
    const countryCode: string = countryList[currCode];
    let countryName: string = "";
    if (typeof Intl !== "undefined" && (Intl as any).DisplayNames) {
      try {
        countryName = new (Intl as any).DisplayNames(["en"], { type: "region" }).of(countryCode) || "";
      } catch (e) {
        // Fallback if region name cannot be fetched
      }
    }
    const displayName: string = countryName ? `${countryName} - ${currCode}` : currCode;

    const newOption: HTMLOptionElement = document.createElement("option");
    newOption.innerText = displayName;
    newOption.value = currCode;

    if (select.name === "from" && currCode === "USD") {
      newOption.selected = true;
    } else if (select.name === "to" && currCode === "INR") {
      newOption.selected = true;
    }

    select.append(newOption);
  } //options to dropdowns

  select.addEventListener("change", (evt: Event): void => {
    updateFlag(evt.target as HTMLSelectElement);
  });
}

const updateExchangeRate = async (): Promise<void> => {
  const amount = document.querySelector<HTMLInputElement>(".amount input")!;
  let amtVal: number = parseFloat(amount.value);

  if (isNaN(amtVal) || amtVal < 1) {
    amtVal = 1;
    amount.value = "1";
  }

  msg.innerText = "Getting exchange rate...";

  try {
    const URL: string = `${BASE_URL}/pair/${fromCurr.value}/${toCurr.value}`;
    const response: Response = await fetch(URL);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data: ExchangeRateResponse = await response.json();

    if (data.result === "error" || !data.conversion_rate) {
      throw new Error("Invalid API response structure");
    }

    const rate: number = data.conversion_rate;
    const finalAmount: number = amtVal * rate;

    // Show conversion with up to 4 decimal places for precision, but strip trailing zeros
    const formattedAmount = Number(finalAmount.toFixed(4));
    msg.innerText = `${amtVal} ${fromCurr.value} = ${formattedAmount} ${toCurr.value}`;
  } catch (error) {
    console.error("Exchange rate fetch error:", error);
    msg.innerText = "Error: Something went wrong. Please check your connection.";
  }
};

const updateFlag = (element: HTMLSelectElement): void => {
  const currCode: string = element.value;
  const countryCode: string = countryList[currCode];
  const newSrc: string = `${FLAGS_URL}/${countryCode}/flat/64.png`;
  const img = element.parentElement!.querySelector<HTMLImageElement>("img")!;
  img.src = newSrc;
}; // flags to the dropdowns

btn.addEventListener("click", (evt: Event): void => {
  evt.preventDefault();
  updateExchangeRate();
});

window.addEventListener("load", (): void => {
  updateExchangeRate();
});
