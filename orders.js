const orderStorageKey = "gonggongon-demo-orders";
const currency = new Intl.NumberFormat("ko-KR");
const ordersList = document.querySelector("#ordersList");
const ordersEmpty = document.querySelector("#ordersEmpty");
const ordersError = document.querySelector("#ordersError");
const responseFilter = document.querySelector("#responseFilter");
const ordersEmptyTitle = document.querySelector("#ordersEmptyTitle");
const ordersEmptyDescription = document.querySelector("#ordersEmptyDescription");
const organizationTypeLabels = {
  provincial_hq: "경상남도청 본청",
  municipality: "시·군",
  municipal_enterprise: "시·군 공기업",
  public_corporation: "공사·공단"
};
const organizationTypes = new Set(Object.keys(organizationTypeLabels));

function readOrders() {
  const saved = localStorage.getItem(orderStorageKey);
  if (!saved) return [];

  const orders = JSON.parse(saved);
  if (!Array.isArray(orders)) throw new TypeError("저장된 수요조사 내역 형식이 올바르지 않습니다.");

  for (const order of orders) {
    if (!order || typeof order.id !== "string" || typeof order.createdAt !== "string" || !Array.isArray(order.items)) {
      throw new TypeError("저장된 수요조사 정보가 올바르지 않습니다.");
    }
    if (Number.isNaN(Date.parse(order.createdAt))) {
      throw new TypeError("저장된 응답 날짜가 올바르지 않습니다.");
    }
    if (order.type === "facility") {
      if (typeof order.facilityName !== "string" || typeof order.products !== "string" || typeof order.capacity !== "string") {
        throw new TypeError("저장된 생산시설 정보가 올바르지 않습니다.");
      }
      continue;
    }
    if (order.type === "service") {
      if (typeof order.organization !== "string" || typeof order.serviceName !== "string" || typeof order.ideas !== "string") {
        throw new TypeError("저장된 용역 수요 정보가 올바르지 않습니다.");
      }
      continue;
    }
    if (order.organizationType && !organizationTypes.has(order.organizationType)) {
      throw new TypeError("저장된 응답기관 구분이 올바르지 않습니다.");
    }
    for (const item of order.items) {
      if (!item || typeof item.name !== "string" || !Number.isInteger(item.quantity) || item.quantity < 1 || !Number.isFinite(item.price)) {
        throw new TypeError("저장된 주문 상품 정보가 올바르지 않습니다.");
      }
    }
  }
  return orders;
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatOrganization(response) {
  const type = response.organizationType;
  const typeLabel = organizationTypeLabels[type];
  if (!typeLabel) return response.organization || "기관 구분 미지정";
  if (type === "provincial_hq") return typeLabel;
  if (type === "municipality") return `${typeLabel} · ${response.municipality}`;
  if (type === "municipal_enterprise") return `${typeLabel} · ${response.municipality} · ${response.organization}`;
  return `${typeLabel} · ${response.organization}`;
}

function renderOrder(order) {
  const card = makeElement("article", "order-card");
  const header = makeElement("div", "order-card-header");
  const identity = makeElement("div", "order-identity");
  identity.append(
    makeElement("strong", "order-number", order.id),
    makeElement("span", "order-date", new Intl.DateTimeFormat("ko-KR", {
      dateStyle: "long",
      timeStyle: "short"
    }).format(new Date(order.createdAt)))
  );
  if (typeof order.organization === "string" && order.organization) {
    const department = order.department ? ` · ${order.department}` : "";
    identity.append(makeElement("span", "order-organization", `${formatOrganization(order)}${department}`));
  }
  header.append(identity, makeElement("span", "order-status", "구매수요 응답"));
  card.append(header);

  const items = makeElement("div", "order-items");
  let total = 0;
  let quantityTotal = 0;
  for (const item of order.items) {
    const row = makeElement("div", "order-item-row");
    const icon = makeElement("span", "order-item-icon", item.icon || "📦");
    icon.setAttribute("aria-hidden", "true");
    if (typeof item.bg === "string" && /^#[\da-f]{6}$/i.test(item.bg)) {
      icon.style.setProperty("--visual-bg", item.bg);
    }
    const info = makeElement("div", "order-item-info");
    info.append(
      makeElement("strong", "", item.name),
      makeElement("span", "", `${item.category || "물품"} · ${item.unit || "단위 미정"}`)
    );
    const quantity = makeElement("span", "order-item-quantity", `${item.quantity}개`);
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    quantityTotal += item.quantity;
    row.append(icon, info, quantity, makeElement("strong", "order-item-total", `${currency.format(itemTotal)}원`));
    items.append(row);
  }
  card.append(items);

  const footer = makeElement("div", "order-card-footer");
  footer.append(
    makeElement("span", "order-item-count", `예상 수량 ${quantityTotal}개`),
    makeElement("span", "order-grand-total", "합계 ")
  );
  footer.lastElementChild.append(makeElement("strong", "", `${currency.format(total)}원`));
  card.append(footer);
  if (typeof order.ideas === "string" && order.ideas) {
    const ideas = makeElement("p", "order-ideas", order.ideas);
    ideas.prepend(makeElement("strong", "", "기타 의견 · "));
    card.append(ideas);
  }
  return card;
}

function renderFacilityResponse(response) {
  const card = makeElement("article", "order-card");
  const header = makeElement("div", "order-card-header");
  const identity = makeElement("div", "order-identity");
  identity.append(
    makeElement("strong", "order-number", response.id),
    makeElement("span", "order-date", new Intl.DateTimeFormat("ko-KR", {
      dateStyle: "long",
      timeStyle: "short"
    }).format(new Date(response.createdAt))),
    makeElement("span", "order-organization", response.facilityName)
  );
  header.append(identity, makeElement("span", "order-status", "생산시설 응답"));
  card.append(header);

  const details = makeElement("div", "facility-response-details");
  details.append(
    makeElement("strong", "", "주요 생산 품목"),
    makeElement("p", "", response.products),
    makeElement("strong", "", "2027년 연간 생산 가능 규모·수량"),
    makeElement("p", "", response.capacity)
  );
  if (response.ideas) {
    details.append(makeElement("strong", "", "기타 아이디어"), makeElement("p", "", response.ideas));
  }
  card.append(details);
  return card;
}

function renderServiceResponse(response) {
  const card = makeElement("article", "order-card");
  const header = makeElement("div", "order-card-header");
  const identity = makeElement("div", "order-identity");
  identity.append(
    makeElement("strong", "order-number", response.id),
    makeElement("span", "order-date", new Intl.DateTimeFormat("ko-KR", {
      dateStyle: "long",
      timeStyle: "short"
    }).format(new Date(response.createdAt))),
    makeElement("span", "order-organization", formatOrganization(response))
  );
  header.append(identity, makeElement("span", "order-status", "용역 수요 응답"));
  card.append(header);

  const details = makeElement("div", "facility-response-details");
  details.append(
    makeElement("strong", "", "희망 용역"),
    makeElement("p", "", response.serviceName),
    makeElement("strong", "", "2027년 예상 횟수"),
    makeElement("p", "", response.frequency ? `${response.frequency}회` : "미기재")
  );
  if (response.ideas) details.append(makeElement("strong", "", "기타 의견"), makeElement("p", "", response.ideas));
  card.append(details);
  return card;
}

function render() {
  try {
    const orders = readOrders();
    const selectedType = responseFilter.value;
    const filteredOrders = orders.filter((order) => {
      if (selectedType === "all") return true;
      if (order.type === "facility") return selectedType === "facility";
      if (order.type === "service") return selectedType === "service";
      if (selectedType.startsWith("municipality:")) {
        return order.organizationType === "municipality" && order.municipality === selectedType.slice("municipality:".length);
      }
      return order.organizationType === selectedType;
    });
    document.querySelector("#orderCount").textContent = String(filteredOrders.length);
    ordersList.replaceChildren(...filteredOrders.map((order) => {
      if (order.type === "facility") return renderFacilityResponse(order);
      if (order.type === "service") return renderServiceResponse(order);
      return renderOrder(order);
    }));
    ordersEmpty.hidden = filteredOrders.length !== 0;
    ordersEmptyTitle.textContent = orders.length === 0
      ? "아직 수요조사 응답이 없습니다"
      : "선택한 구분의 응답이 없습니다";
    ordersEmptyDescription.textContent = orders.length === 0
      ? "예상품목과 수량을 선택하고 시연 응답을 제출하면 여기에 표시됩니다."
      : "다른 기관 구분을 선택하거나 전체 응답으로 바꿔보세요.";
    ordersError.hidden = true;
  } catch (error) {
    console.error("수요조사 시연 내역을 불러오지 못했습니다.", error);
    ordersList.replaceChildren();
    ordersEmpty.hidden = true;
    ordersError.hidden = false;
  }
}

responseFilter.addEventListener("change", render);
render();
