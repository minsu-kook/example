const products = [
  { id: "paper-a4", name: "복사용지 A4 80g", category: "사무용품", description: "기관에서 자주 쓰는 기본 용지", price: 24800, unit: "1박스 · 2,500매", icon: "📄", bg: "#edf5ec", badge: "기관 필수품" },
  { id: "tissue", name: "롤 화장지 3겹", category: "위생·청소용품", description: "공공시설 화장실용 대용량", price: 32900, unit: "30롤 · 2팩", icon: "🧻", bg: "#f7f1e7", badge: "시연 상품" },
  { id: "wet-wipes", name: "다목적 물티슈", category: "위생·청소용품", description: "시설 관리에 편리한 캡형", price: 18900, unit: "100매 · 10팩", icon: "🫧", bg: "#edf4f7", badge: "시연 상품" },
  { id: "file-folder", name: "A4 서류 파일철", category: "사무용품", description: "문서 분류와 보관을 간편하게", price: 12600, unit: "10개입 · 5세트", icon: "🗂️", bg: "#f2eef8", badge: "사무용품" },
  { id: "storage-box", name: "튼튼한 보관박스", category: "시설·보관용품", description: "적재와 문서 보관에 적합", price: 15400, unit: "중형 · 5개", icon: "📦", bg: "#f7eee7", badge: "시연 상품" },
  { id: "trash-bag", name: "종량제봉투 20L", category: "시설·보관용품", description: "시설 운영용 규격 봉투", price: 24000, unit: "100매 · 예시", icon: "♻️", bg: "#edf3e6", badge: "규격 확인" },
  { id: "liquid-soap", name: "대용량 물비누", category: "위생·청소용품", description: "공용 세면대 리필용", price: 21500, unit: "4L · 4통", icon: "🧴", bg: "#eaf3f5", badge: "시연 상품" },
  { id: "woven-sack", name: "다용도 마대자루", category: "시설·보관용품", description: "시설 정리와 폐기물 분리용", price: 17500, unit: "20장 · 예시", icon: "🧺", bg: "#f3eee6", badge: "시연 상품" }
];

const services = [
  { id: "aircon-cleaning", name: "에어컨 분해·세척", category: "시설 청소", description: "천장형·벽걸이형 등 시설 환경에 맞춘 청소", icon: "❄️", bg: "#eaf3f7" },
  { id: "building-cleaning", name: "건물 정기 청소", category: "시설 청소", description: "공용 공간과 사무 공간의 정기 관리", icon: "🧹", bg: "#eef5e9" },
  { id: "exterior-cleaning", name: "건물 외벽 청소", category: "시설 청소", description: "시설 규모와 외벽 상태를 확인하는 전문 작업", icon: "🏢", bg: "#f1eff8" },
  { id: "water-tank-cleaning", name: "저수조 청소", category: "시설 관리", description: "건물 저수조 위생 관리를 위한 청소 서비스", icon: "💧", bg: "#eaf4f5" },
  { id: "document-shredding", name: "문서 파쇄 서비스", category: "문서 관리", description: "기관 문서의 안전한 수거 및 파쇄 상담", icon: "🗃️", bg: "#f6f0e9" }
];

const productCategories = ["전체", "사무용품", "위생·청소용품", "시설·보관용품"];
const serviceCategories = ["전체", "시설 청소", "시설 관리", "문서 관리"];
const municipalities = [
  "창원시", "진주시", "통영시", "사천시", "김해시", "밀양시", "거제시", "양산시",
  "의령군", "함안군", "창녕군", "고성군", "남해군", "하동군", "산청군", "함양군", "거창군", "합천군"
];
const municipalityTypes = new Set(["municipality", "municipal_enterprise"]);
const orderStorageKey = "gonggongon-demo-orders";
const state = { mode: "products", category: "전체", search: "", cart: new Map() };
const currency = new Intl.NumberFormat("ko-KR");

const productGrid = document.querySelector("#productGrid");
const categoryList = document.querySelector("#categoryList");
const resultsLabel = document.querySelector("#resultsLabel");
const emptyState = document.querySelector("#emptyState");
const cartCount = document.querySelector("#cartCount");
const cartDialog = document.querySelector("#cartDialog");
const cartContent = document.querySelector("#cartContent");
const cartSummary = document.querySelector("#cartSummary");
const toast = document.querySelector("#toast");
let toastTimer;

function getItems() {
  return state.mode === "products" ? products : services;
}

function renderCategories() {
  const categories = state.mode === "products" ? productCategories : serviceCategories;
  categoryList.replaceChildren(...categories.map((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `category-chip${state.category === category ? " selected" : ""}`;
    button.textContent = category;
    button.setAttribute("aria-pressed", String(state.category === category));
    button.addEventListener("click", () => {
      state.category = category;
      render();
    });
    return button;
  }));
}

function getFilteredItems() {
  const query = state.search.trim().toLocaleLowerCase("ko-KR");
  let items = getItems().filter((item) => {
    const matchesCategory = state.category === "전체" || item.category === state.category;
    const matchesSearch = !query || `${item.name} ${item.category} ${item.description}`.toLocaleLowerCase("ko-KR").includes(query);
    return matchesCategory && matchesSearch;
  });

  if (state.mode === "products") {
    const sort = document.querySelector("#sortSelect").value;
    if (sort === "name") items = [...items].sort((a, b) => a.name.localeCompare(b.name, "ko"));
    if (sort === "price-low") items = [...items].sort((a, b) => a.price - b.price);
    if (sort === "price-high") items = [...items].sort((a, b) => b.price - a.price);
  }
  return items;
}

function productCard(item) {
  const article = document.createElement("article");
  article.className = "product-card";
  article.innerHTML = `
    <div class="product-visual" style="--visual-bg:${item.bg}">
      <span class="product-badge">${item.badge}</span>
      <span class="visual-icon" aria-hidden="true">${item.icon}</span>
    </div>
    <div class="product-body">
      <span class="product-category">${item.category}</span>
      <strong class="product-name">${item.name}</strong>
      <p class="product-description">${item.description}</p>
      <div class="product-footer">
        <span class="product-price">${currency.format(item.price)}<small>원 / ${item.unit}</small></span>
        <button class="add-button" type="button" aria-label="${item.name} 예상 수량 추가">+</button>
      </div>
    </div>`;
  article.querySelector(".add-button").addEventListener("click", () => addToCart(item.id));
  return article;
}

function serviceCard(item) {
  const article = document.createElement("article");
  article.className = "service-card";
  article.innerHTML = `
    <div class="service-visual" style="--visual-bg:${item.bg}" aria-hidden="true">${item.icon}</div>
    <span class="product-category">${item.category}</span>
    <strong class="product-name">${item.name}</strong>
    <p class="product-description">${item.description}</p>
    <div class="service-action"><span>상담 후 견적 안내</span><button class="request-button" type="button">상담 요청 →</button></div>`;
  article.querySelector(".request-button").addEventListener("click", () => openServiceRequest(item));
  return article;
}

function render() {
  renderCategories();
  const items = getFilteredItems();
  const noun = state.mode === "products" ? "물품" : "서비스";
  resultsLabel.innerHTML = `${state.search ? "검색 결과" : state.category === "전체" ? `추천 ${noun}` : state.category} <b>${items.length}</b>`;
  productGrid.replaceChildren(...items.map(state.mode === "products" ? productCard : serviceCard));
  productGrid.hidden = items.length === 0;
  emptyState.hidden = items.length !== 0;
  document.querySelector("#sortSelect").closest(".sort-select").hidden = state.mode !== "products";
  document.querySelector("#productsTab").classList.toggle("selected", state.mode === "products");
  document.querySelector("#servicesTab").classList.toggle("selected", state.mode === "services");
  document.querySelector("#productsTab").setAttribute("aria-selected", String(state.mode === "products"));
  document.querySelector("#servicesTab").setAttribute("aria-selected", String(state.mode === "services"));
}

function setMode(mode) {
  state.mode = mode;
  state.category = "전체";
  state.search = "";
  document.querySelector("#searchInput").value = "";
  render();
}

function addToCart(id) {
  const item = products.find((product) => product.id === id);
  if (!item) return;
  state.cart.set(id, (state.cart.get(id) || 0) + 1);
  updateCartCount();
  showToast(`${item.name} 예상 수량을 목록에 추가했습니다.`);
}

function updateCartCount() {
  const count = [...state.cart.values()].reduce((total, quantity) => total + quantity, 0);
  cartCount.textContent = String(count);
  document.querySelector("#openCart").setAttribute("aria-label", `조사 품목 목록 열기, 품목 ${count}개`);
}

function renderCart() {
  const entries = [...state.cart.entries()].map(([id, quantity]) => ({
    item: products.find((product) => product.id === id),
    quantity
  })).filter((entry) => entry.item);

  if (entries.length === 0) {
    cartContent.innerHTML = '<div class="cart-empty">조사할 품목이 없습니다.<br />예상 품목과 수량을 선택해 주세요.</div>';
    cartSummary.innerHTML = "";
    document.querySelector("#checkoutForm").hidden = true;
    return;
  }

  document.querySelector("#checkoutForm").hidden = false;
  cartContent.replaceChildren(...entries.map(({ item, quantity }) => {
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <span class="cart-row-icon" style="--visual-bg:${item.bg}" aria-hidden="true">${item.icon}</span>
      <span class="cart-row-info"><b>${item.name}</b><small>${currency.format(item.price)}원 / ${item.unit}</small></span>
      <span class="quantity-control">
        <button type="button" data-quantity="-1" aria-label="${item.name} 수량 줄이기">−</button>
        <span>${quantity}</span>
        <button type="button" data-quantity="1" aria-label="${item.name} 수량 늘리기">+</button>
      </span>
      <span class="cart-row-total">${currency.format(item.price * quantity)}원</span>`;
    row.querySelectorAll("[data-quantity]").forEach((button) => {
      button.addEventListener("click", () => changeQuantity(item.id, Number(button.dataset.quantity)));
    });
    return row;
  }));
  const total = entries.reduce((sum, { item, quantity }) => sum + item.price * quantity, 0);
  cartSummary.innerHTML = `<span>예상 구매액 <small>(예시 단가)</small></span><strong>${currency.format(total)}원</strong>`;
}

function changeQuantity(id, amount) {
  const next = (state.cart.get(id) || 0) + amount;
  if (next <= 0) state.cart.delete(id);
  else state.cart.set(id, next);
  updateCartCount();
  renderCart();
}

function configureOrganizationForm(form) {
  const typeSelect = form.elements.organizationType;
  const municipalitySelect = form.elements.municipality;
  const organizationInput = form.elements.organization;
  const municipalityField = form.querySelector("[data-municipality-field]");
  const organizationField = form.querySelector("[data-organization-name-field]");

  municipalities.forEach((municipality) => {
    const option = document.createElement("option");
    option.value = municipality;
    option.textContent = municipality;
    municipalitySelect.append(option);
  });

  const updateFields = () => {
    const type = typeSelect.value;
    const needsMunicipality = municipalityTypes.has(type);
    const needsOrganizationName = type === "municipal_enterprise" || type === "public_corporation";
    municipalityField.hidden = !needsMunicipality;
    municipalitySelect.required = needsMunicipality;
    organizationField.hidden = !needsOrganizationName;
    organizationInput.required = needsOrganizationName;

    if (type === "provincial_hq") organizationInput.value = "경상남도청 본청";
    else if (!needsOrganizationName) organizationInput.value = "";
    if (!needsMunicipality) municipalitySelect.value = "";
  };
  typeSelect.addEventListener("change", updateFields);
  form.addEventListener("reset", () => queueMicrotask(updateFields));
  updateFields();
}

function getOrganizationDetails(form) {
  const organizationType = form.elements.organizationType.value;
  const municipality = municipalityTypes.has(organizationType) ? form.elements.municipality.value : "";
  const organization = organizationType === "provincial_hq"
    ? "경상남도청 본청"
    : organizationType === "municipality"
      ? municipality
      : form.elements.organization.value.trim();
  return { organizationType, municipality, organization };
}

function saveSurveyResponse() {
  const items = [...state.cart.entries()].map(([id, quantity]) => {
    const item = products.find((product) => product.id === id);
    if (!item) return null;
    return {
      id: item.id,
      name: item.name,
      category: item.category,
      unit: item.unit,
      price: item.price,
      icon: item.icon,
      bg: item.bg,
      quantity
    };
  }).filter(Boolean);

  const form = document.querySelector("#checkoutForm");
  const response = {
    id: `SURVEY-${Date.now().toString(36).toUpperCase()}`,
    ...getOrganizationDetails(form),
    department: form.elements.department.value.trim(),
    ideas: form.elements.ideas.value.trim(),
    createdAt: new Date().toISOString(),
    items
  };

  return storeSurveyResponse(response);
}

function saveFacilitySurvey(form) {
  const response = {
    type: "facility",
    id: `FACILITY-${Date.now().toString(36).toUpperCase()}`,
    facilityName: form.elements.facilityName.value.trim(),
    products: form.elements.products.value.trim(),
    capacity: form.elements.capacity.value.trim(),
    ideas: form.elements.ideas.value.trim(),
    createdAt: new Date().toISOString(),
    items: []
  };
  return storeSurveyResponse(response);
}

function saveServiceSurvey(form) {
  const response = {
    type: "service",
    id: `SERVICE-${Date.now().toString(36).toUpperCase()}`,
    ...getOrganizationDetails(form),
    serviceName: form.elements.serviceName.value.trim(),
    frequency: form.elements.frequency.value.trim(),
    ideas: form.elements.details.value.trim(),
    createdAt: new Date().toISOString(),
    items: []
  };
  return storeSurveyResponse(response);
}

function storeSurveyResponse(response) {
  try {
    const savedResponses = JSON.parse(localStorage.getItem(orderStorageKey) || "[]");
    if (!Array.isArray(savedResponses)) throw new TypeError("수요조사 내역 형식이 올바르지 않습니다.");
    localStorage.setItem(orderStorageKey, JSON.stringify([response, ...savedResponses]));
    return true;
  } catch (error) {
    console.error("수요조사 시연 내역을 저장하지 못했습니다.", error);
    showToast("시연 내역을 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.");
    return false;
  }
}

function openServiceRequest(service) {
  const form = document.querySelector("#serviceForm");
  form.elements.serviceName.value = service.name;
  form.elements.serviceDisplay.value = service.name;
  document.querySelector("#serviceDialog").showModal();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

document.querySelector("#productsTab").addEventListener("click", () => setMode("products"));
document.querySelector("#servicesTab").addEventListener("click", () => setMode("services"));
document.querySelector("#sortSelect").addEventListener("change", render);
configureOrganizationForm(document.querySelector("#checkoutForm"));
configureOrganizationForm(document.querySelector("#serviceForm"));
document.querySelector("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.search = document.querySelector("#searchInput").value;
  state.category = "전체";
  render();
  document.querySelector("#catalog").scrollIntoView({ behavior: "smooth" });
});
document.querySelectorAll("[data-search]").forEach((button) => {
  button.addEventListener("click", () => {
    const query = button.dataset.search;
    document.querySelector("#searchInput").value = query;
    state.search = query;
    state.mode = query.includes("청소") ? "services" : "products";
    state.category = "전체";
    render();
    document.querySelector("#catalog").scrollIntoView({ behavior: "smooth" });
  });
});
document.querySelector("#openCart").addEventListener("click", () => {
  renderCart();
  cartDialog.showModal();
});
document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => document.querySelector(`#${button.dataset.close}`).close());
});
document.querySelector("#checkoutForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (state.cart.size === 0) return;
  if (!saveSurveyResponse()) return;
  state.cart.clear();
  updateCartCount();
  renderCart();
  cartDialog.close();
  event.currentTarget.reset();
  showToast("수요조사 시연 응답을 저장했습니다. 상단의 조사 내역에서 확인할 수 있습니다.");
});
document.querySelector("#serviceForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const serviceName = form.elements.serviceName.value;
  if (!saveServiceSurvey(form)) return;
  event.currentTarget.reset();
  document.querySelector("#serviceDialog").close();
  showToast(`${serviceName} 용역 수요를 저장했습니다. 조사 내역에서 확인할 수 있습니다.`);
});
document.querySelector("#openFacilitySurvey").addEventListener("click", () => {
  document.querySelector("#facilityDialog").showModal();
});
document.querySelector("#facilityForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!saveFacilitySurvey(event.currentTarget)) return;
  event.currentTarget.reset();
  document.querySelector("#facilityDialog").close();
  showToast("생산시설 시연 응답을 저장했습니다. 조사 내역에서 확인할 수 있습니다.");
});
document.querySelector("#resetFilters").addEventListener("click", () => {
  state.search = "";
  state.category = "전체";
  document.querySelector("#searchInput").value = "";
  render();
});
document.querySelector("#viewAll").addEventListener("click", () => setMode("products"));
document.querySelector("#browseServices").addEventListener("click", () => {
  setMode("services");
  document.querySelector("#catalog").scrollIntoView({ behavior: "smooth" });
});
document.querySelector("[data-mode-link='services']").addEventListener("click", (event) => {
  event.preventDefault();
  setMode("services");
  document.querySelector("#catalog").scrollIntoView({ behavior: "smooth" });
});

render();
