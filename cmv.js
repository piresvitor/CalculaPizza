const CMV_STORAGE_KEY = 'calcula_pizza_cmv_products_v1';

const DEFAULT_CMV_PRODUCTS = [
  {
    id: 'prod-frango-catupiry',
    name: 'Frango c/ Catupiry',
    operationalCost: 10.00,
    boxCost: 2.15,
    ingredients: [
      { name: 'Massa', qty: 1.000, unit: 'un', unitPrice: 0.74 },
      { name: 'Molho de Tomate', qty: 0.060, unit: 'kg', unitPrice: 5.81 },
      { name: 'Mussarela', qty: 0.250, unit: 'kg', unitPrice: 32.99 },
      { name: 'Frango', qty: 0.200, unit: 'kg', unitPrice: 22.99 },
      { name: 'Catupiry', qty: 0.100, unit: 'kg', unitPrice: 29.94 },
      { name: 'Milho', qty: 0.050, unit: 'kg', unitPrice: 13.50 },
      { name: 'Azeitona e Oregano', qty: 1.000, unit: 'un', unitPrice: 0.20 }
    ]
  }
];

let cmvProducts = [];
let editingIngredientIndex = null;
let draftProduct = {
  id: '',
  name: 'Frango c/ Catupiry',
  operationalCost: 10.00,
  boxCost: 2.15,
  ingredients: []
};

// Tipo selecionado para cada gráfico do CMV: 'doughnut' | 'bar' (barras horizontais)
let cmvChartTypes = {
  ingredients: 'doughnut',
  composition: 'doughnut'
};

let cmvIngredientsChartInstance = null;
let cmvCompositionChartInstance = null;

const CMV_CHART_PALETTE = [
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#38bdf8', // sky-400
  '#f43f5e', // rose-500
  '#a78bfa', // violet-400
  '#2dd4bf', // teal-400
  '#fb923c', // orange-400
  '#818cf8'  // indigo-400
];

function formatCurrencyBR(value) {
  return `R$ ${Number(value || 0).toFixed(2).replace('.', ',')}`;
}

function formatQtyBR(value) {
  return Number(value || 0).toFixed(3).replace('.', ',');
}

function computeProductTotals(prod) {
  const ingList = Array.isArray(prod.ingredients) ? prod.ingredients : [];
  const ingredientsCost = ingList.reduce((acc, item) => {
    const lineCost = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
    return acc + lineCost;
  }, 0);

  const operational = Number(prod.operationalCost) || 0;
  const box = Number(prod.boxCost) || 0;
  const cmvTotal = ingredientsCost + box;
  const grandTotal = ingredientsCost + box + operational;

  return {
    ingredientsCost,
    operational,
    box,
    cmvTotal,
    grandTotal
  };
}

function loadCmvProducts() {
  const raw = localStorage.getItem(CMV_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        cmvProducts = parsed;
        loadProductIntoDraft(cmvProducts[0].id);
        renderCmvModule();
        return;
      }
    } catch (err) {
      console.error('Erro ao ler produtos CMV:', err);
    }
  }

  cmvProducts = JSON.parse(JSON.stringify(DEFAULT_CMV_PRODUCTS));
  saveCmvProducts();
  loadProductIntoDraft(cmvProducts[0].id);
  renderCmvModule();
}

function saveCmvProducts() {
  localStorage.setItem(CMV_STORAGE_KEY, JSON.stringify(cmvProducts));
}

function resetIngredientFormState() {
  editingIngredientIndex = null;
  document.getElementById('ingName').value = '';
  document.getElementById('ingQty').value = '';
  document.getElementById('ingUnit').value = 'kg';
  document.getElementById('ingUnitPrice').value = '';

  const label = document.getElementById('ing-form-label');
  const cancelBtn = document.getElementById('cancel-edit-ing-btn');
  const submitText = document.getElementById('submit-ing-text');
  const submitIcon = document.getElementById('submit-ing-icon');

  if (label) label.textContent = 'Adicionar Ingrediente';
  if (cancelBtn) cancelBtn.classList.add('hidden');
  if (submitText) submitText.textContent = 'Adicionar Ingrediente à Lista';
  if (submitIcon) submitIcon.className = 'fa-solid fa-plus text-emerald-400';
}

function startEditIngredient(index) {
  const ing = draftProduct.ingredients[index];
  if (!ing) return;

  editingIngredientIndex = index;
  document.getElementById('ingName').value = ing.name;
  document.getElementById('ingQty').value = ing.qty;
  document.getElementById('ingUnit').value = ing.unit || 'kg';
  document.getElementById('ingUnitPrice').value = ing.unitPrice;

  const label = document.getElementById('ing-form-label');
  const cancelBtn = document.getElementById('cancel-edit-ing-btn');
  const submitText = document.getElementById('submit-ing-text');
  const submitIcon = document.getElementById('submit-ing-icon');

  if (label) label.textContent = `Editando: ${ing.name}`;
  if (cancelBtn) cancelBtn.classList.remove('hidden');
  if (submitText) submitText.textContent = 'Atualizar Ingrediente';
  if (submitIcon) submitIcon.className = 'fa-solid fa-check text-amber-400';

  document.getElementById('ingName').focus();
  renderDraftPreview();
}

function cancelEditIngredient() {
  resetIngredientFormState();
  renderDraftPreview();
}

function startNewProductForm() {
  resetIngredientFormState();
  draftProduct = {
    id: '',
    name: '',
    operationalCost: 10.00,
    boxCost: 2.15,
    ingredients: []
  };
  document.getElementById('cmvEditingId').value = '';
  document.getElementById('cmvProductName').value = '';
  document.getElementById('cmvOperationalCost').value = '10.00';
  document.getElementById('cmvBoxCost').value = '2.15';
  document.getElementById('editing-badge').classList.add('hidden');
  renderCmvModule();
}

function loadProductIntoDraft(productId) {
  const found = cmvProducts.find((p) => p.id === productId);
  if (!found) return;

  resetIngredientFormState();
  draftProduct = JSON.parse(JSON.stringify(found));
  document.getElementById('cmvEditingId').value = found.id;
  document.getElementById('cmvProductName').value = found.name;
  document.getElementById('cmvOperationalCost').value = Number(found.operationalCost || 0).toFixed(2);
  document.getElementById('cmvBoxCost').value = Number(found.boxCost || 0).toFixed(2);
  document.getElementById('editing-badge').classList.remove('hidden');
  renderCmvModule();
}

function syncDraftFromInputs() {
  const rawName = document.getElementById('cmvProductName') ? document.getElementById('cmvProductName').value.trim() : '';
  draftProduct.id = document.getElementById('cmvEditingId') ? document.getElementById('cmvEditingId').value : '';
  draftProduct.name = rawName || 'Produto sem nome';
  draftProduct.operationalCost = Math.max(0, parseFloat(document.getElementById('cmvOperationalCost').value) || 0);
  draftProduct.boxCost = Math.max(0, parseFloat(document.getElementById('cmvBoxCost').value) || 0);
}

function saveIngredientToDraft() {
  const nameInput = document.getElementById('ingName');
  const qtyInput = document.getElementById('ingQty');
  const unitInput = document.getElementById('ingUnit');
  const priceInput = document.getElementById('ingUnitPrice');

  const name = nameInput.value.trim();
  const qty = parseFloat(qtyInput.value);
  const unitPrice = parseFloat(priceInput.value);
  const unit = unitInput.value;

  if (!name || isNaN(qty) || qty <= 0 || isNaN(unitPrice) || unitPrice < 0) {
    if (typeof showToast === 'function') {
      showToast('Preencha nome, quantidade e preço do ingrediente.', 'error');
    }
    return;
  }

  syncDraftFromInputs();
  const ingredientData = { name, qty, unit, unitPrice };

  if (editingIngredientIndex !== null && draftProduct.ingredients[editingIngredientIndex] !== undefined) {
    draftProduct.ingredients[editingIngredientIndex] = ingredientData;
    if (typeof showToast === 'function') {
      showToast(`Ingrediente "${name}" atualizado!`, 'success');
    }
  } else {
    draftProduct.ingredients.push(ingredientData);
  }

  resetIngredientFormState();
  nameInput.focus();
  renderCmvModule();
}

function removeIngredientFromDraft(index) {
  syncDraftFromInputs();
  draftProduct.ingredients.splice(index, 1);
  if (editingIngredientIndex === index) {
    resetIngredientFormState();
  }
  renderCmvModule();
}

function saveProductFromForm() {
  syncDraftFromInputs();

  if (!document.getElementById('cmvProductName').value.trim()) {
    if (typeof showToast === 'function') {
      showToast('Informe o nome do produto antes de salvar.', 'error');
    }
    return;
  }

  if (draftProduct.id) {
    const idx = cmvProducts.findIndex((p) => p.id === draftProduct.id);
    if (idx !== -1) {
      cmvProducts[idx] = JSON.parse(JSON.stringify(draftProduct));
    }
  } else {
    draftProduct.id = `prod-${Date.now()}`;
    cmvProducts.unshift(JSON.parse(JSON.stringify(draftProduct)));
    document.getElementById('cmvEditingId').value = draftProduct.id;
    document.getElementById('editing-badge').classList.remove('hidden');
  }

  saveCmvProducts();
  renderCmvModule();

  if (typeof showToast === 'function') {
    showToast(`Produto "${draftProduct.name}" salvo no LocalStorage!`, 'success');
  }
}

function deleteSavedProduct(productId) {
  cmvProducts = cmvProducts.filter((p) => p.id !== productId);
  saveCmvProducts();

  if (draftProduct.id === productId) {
    if (cmvProducts.length > 0) {
      loadProductIntoDraft(cmvProducts[0].id);
    } else {
      startNewProductForm();
    }
  }

  renderCmvModule();
  if (typeof showToast === 'function') {
    showToast('Produto removido.', 'success');
  }
}

function sendDraftToPricing() {
  syncDraftFromInputs();
  const totals = computeProductTotals(draftProduct);

  if (typeof applyCmvToPricingCalculator === 'function') {
    applyCmvToPricingCalculator({
      name: draftProduct.name,
      ingredientsCost: totals.ingredientsCost,
      boxCost: totals.box,
      operationalCost: totals.operational
    });
  }
}

function setCmvChartType(chartKey, type) {
  cmvChartTypes[chartKey] = type;

  const activeClass = 'px-2 py-1 text-[11px] font-mono rounded-md bg-emerald-600 text-white font-semibold';
  const inactiveClass = 'px-2 py-1 text-[11px] font-mono rounded-md text-zinc-400 hover:text-white';

  if (chartKey === 'ingredients') {
    document.getElementById('btn-chart-ing-doughnut').className = type === 'doughnut' ? activeClass : inactiveClass;
    document.getElementById('btn-chart-ing-bar').className = type === 'bar' ? activeClass : inactiveClass;
  } else {
    document.getElementById('btn-chart-comp-doughnut').className = type === 'doughnut' ? activeClass : inactiveClass;
    document.getElementById('btn-chart-comp-bar').className = type === 'bar' ? activeClass : inactiveClass;
  }

  renderCmvCharts(computeProductTotals(draftProduct));
}

function buildChartConfig(type, labels, values, colors) {
  const total = values.reduce((sum, v) => sum + (Number(v) || 0), 0);
  const isHorizontalBar = type === 'bar';

  return {
    type: isHorizontalBar ? 'bar' : 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: colors,
          borderColor: isHorizontalBar ? colors : '#18181c',
          borderWidth: isHorizontalBar ? 0 : 2,
          borderRadius: isHorizontalBar ? 6 : 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: isHorizontalBar ? 'y' : undefined,
      cutout: !isHorizontalBar ? '62%' : undefined,
      plugins: {
        legend: {
          display: !isHorizontalBar,
          position: 'bottom',
          labels: {
            color: '#d4d4d8',
            boxWidth: 10,
            padding: 10,
            font: {
              family: 'Inter, sans-serif',
              size: 11
            }
          }
        },
        tooltip: {
          backgroundColor: '#09090b',
          titleColor: '#ffffff',
          bodyColor: '#e4e4e7',
          borderColor: '#2e2e36',
          borderWidth: 1,
          titleFont: { family: 'Inter, sans-serif', size: 12 },
          bodyFont: { family: 'JetBrains Mono, monospace', size: 11 },
          callbacks: {
            label: (ctx) => {
              const val = Number(ctx.parsed.x ?? ctx.parsed ?? 0);
              const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0';
              return ` ${formatCurrencyBR(val)} (${pct}%)`;
            }
          }
        }
      },
      scales: isHorizontalBar
        ? {
            x: {
              beginAtZero: true,
              grid: { color: '#27272d' },
              ticks: {
                color: '#a1a1aa',
                font: { family: 'JetBrains Mono, monospace', size: 10 },
                callback: (val) => `R$ ${val}`
              }
            },
            y: {
              grid: { display: false },
              ticks: {
                color: '#e4e4e7',
                font: { family: 'Inter, sans-serif', size: 11 }
              }
            }
          }
        : {}
    }
  };
}

function renderCmvCharts(totals) {
  if (typeof Chart === 'undefined') return;

  // 1. Gráfico de Ingredientes
  const ingCanvas = document.getElementById('cmvIngredientsChart');
  if (ingCanvas) {
    const ingLabels = draftProduct.ingredients.length > 0
      ? draftProduct.ingredients.map((i) => i.name)
      : ['Sem ingredientes'];
    const ingValues = draftProduct.ingredients.length > 0
      ? draftProduct.ingredients.map((i) => Number(((Number(i.qty) || 0) * (Number(i.unitPrice) || 0)).toFixed(2)))
      : [0];
    const ingColors = ingLabels.map((_, idx) => CMV_CHART_PALETTE[idx % CMV_CHART_PALETTE.length]);

    if (cmvIngredientsChartInstance) cmvIngredientsChartInstance.destroy();
    cmvIngredientsChartInstance = new Chart(
      ingCanvas.getContext('2d'),
      buildChartConfig(cmvChartTypes.ingredients, ingLabels, ingValues, ingColors)
    );
  }

  // 2. Gráfico de Composição Total (Ingredientes, Embalagem/Caixa, Operacional)
  const compCanvas = document.getElementById('cmvCompositionChart');
  if (compCanvas) {
    const compLabels = ['Ingredientes', 'Embalagem / Caixa', 'Operacional'];
    const compValues = [
      Number((totals.ingredientsCost || 0).toFixed(2)),
      Number((totals.box || 0).toFixed(2)),
      Number((totals.operational || 0).toFixed(2))
    ];
    const compColors = ['#10b981', '#38bdf8', '#f59e0b'];

    if (cmvCompositionChartInstance) cmvCompositionChartInstance.destroy();
    cmvCompositionChartInstance = new Chart(
      compCanvas.getContext('2d'),
      buildChartConfig(cmvChartTypes.composition, compLabels, compValues, compColors)
    );
  }
}

function renderSavedProductsList() {
  const container = document.getElementById('saved-products-list');
  const countEl = document.getElementById('saved-products-count');
  if (!container || !countEl) return;

  countEl.textContent = cmvProducts.length;

  if (cmvProducts.length === 0) {
    container.innerHTML = `<p class="text-xs text-zinc-500 py-4 text-center">Nenhum produto salvo ainda.</p>`;
    return;
  }

  container.innerHTML = cmvProducts.map((prod) => {
    const totals = computeProductTotals(prod);
    const isSelected = prod.id === draftProduct.id;

    return `
      <div class="flex items-center justify-between gap-2 p-3 rounded-xl border ${isSelected ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-dark-850 border-dark-700'} transition">
        <button type="button" onclick="loadProductIntoDraft('${prod.id}')" class="text-left flex-1 min-w-0">
          <div class="text-xs font-bold text-white truncate">${prod.name}</div>
          <div class="text-[11px] font-mono text-zinc-400 mt-0.5">
            CMV: <span class="text-emerald-400">${formatCurrencyBR(totals.cmvTotal)}</span> • Total: <span class="text-rose-400">${formatCurrencyBR(totals.grandTotal)}</span>
          </div>
        </button>
        <button type="button" onclick="deleteSavedProduct('${prod.id}')" title="Excluir produto" class="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-dark-800 transition">
          <i class="fa-solid fa-trash text-xs"></i>
        </button>
      </div>
    `;
  }).join('');
}

function renderDraftPreview() {
  syncDraftFromInputs();

  const countEl = document.getElementById('draft-ing-count');
  if (countEl) countEl.textContent = draftProduct.ingredients.length;

  const ingListEl = document.getElementById('draft-ingredients-list');
  if (ingListEl) {
    if (draftProduct.ingredients.length === 0) {
      ingListEl.innerHTML = `<p class="text-[11px] text-zinc-500 text-center py-3">Nenhum ingrediente adicionado ainda.</p>`;
    } else {
      ingListEl.innerHTML = draftProduct.ingredients.map((ing, idx) => {
        const cost = (Number(ing.qty) || 0) * (Number(ing.unitPrice) || 0);
        const editingClass = editingIngredientIndex === idx ? 'is-editing' : '';

        return `
          <div class="ingredient-row-card ${editingClass}">
            <div class="min-w-0 flex-1">
              <div class="text-xs font-semibold text-white truncate">${ing.name}</div>
              <div class="text-[11px] font-mono text-zinc-400">
                ${formatQtyBR(ing.qty)} ${ing.unit} × ${formatCurrencyBR(ing.unitPrice)}
              </div>
            </div>
            <div class="flex items-center gap-2.5 shrink-0 font-mono text-xs">
              <span class="text-emerald-400 font-bold">${formatCurrencyBR(cost)}</span>
              <button type="button" onclick="startEditIngredient(${idx})" title="Editar ingrediente" class="text-zinc-400 hover:text-amber-400 transition">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" onclick="removeIngredientFromDraft(${idx})" title="Excluir ingrediente" class="text-zinc-400 hover:text-rose-400 transition">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  const totals = computeProductTotals(draftProduct);
  document.getElementById('sheet-product-title').textContent = draftProduct.name;
  document.getElementById('sheet-ingredients-summary').textContent = formatCurrencyBR(totals.ingredientsCost);
  document.getElementById('sheet-operational-highlight').textContent = formatCurrencyBR(totals.operational);
  document.getElementById('sheet-box-highlight').textContent = formatCurrencyBR(totals.box);
  document.getElementById('sheet-cmv-summary').textContent = formatCurrencyBR(totals.cmvTotal);
  document.getElementById('sheet-total-summary').textContent = formatCurrencyBR(totals.grandTotal);

  const tbody = document.getElementById('cmv-sheet-tbody');
  if (tbody) {
    if (draftProduct.ingredients.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-6 text-zinc-500 font-sans text-xs">
            Adicione ingredientes para visualizar a tabela de custos do produto.
          </td>
        </tr>
      `;
    } else {
      tbody.innerHTML = draftProduct.ingredients.map((ing, idx) => {
        const qty = Number(ing.qty) || 0;
        const unitPrice = Number(ing.unitPrice) || 0;
        const cost = qty * unitPrice;

        return `
          <tr>
            <td class="font-sans font-medium text-zinc-100">${ing.name}</td>
            <td class="text-right">${formatQtyBR(qty)} <span class="text-[10px] text-zinc-500 uppercase">${ing.unit || 'kg'}</span></td>
            <td class="text-right">${formatCurrencyBR(unitPrice)}</td>
            <td class="text-right text-emerald-400 font-bold">${formatCurrencyBR(cost)}</td>
            <td class="text-center">
              <div class="inline-flex items-center justify-center gap-2">
                <button type="button" onclick="startEditIngredient(${idx})" title="Editar ingrediente" class="text-zinc-400 hover:text-amber-400 transition">
                  <i class="fa-solid fa-pen"></i>
                </button>
                <button type="button" onclick="removeIngredientFromDraft(${idx})" title="Excluir ingrediente" class="text-zinc-400 hover:text-rose-400 transition">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  renderCmvCharts(totals);
}

function renderCmvModule() {
  renderSavedProductsList();
  renderDraftPreview();
}

function exportCmvCsv() {
  syncDraftFromInputs();
  const listToExport = cmvProducts.length > 0 ? cmvProducts : [draftProduct];

  const rows = [
    [
      'Produto',
      'Ingrediente',
      'QTD',
      'Unidade',
      'Preço KG ou Un',
      'Custo Ingrediente',
      'Operacional',
      'Caixa / Embalagem',
      'CMV Total',
      'Total Geral'
    ]
  ];

  listToExport.forEach((prod) => {
    const totals = computeProductTotals(prod);
    const fmtNum = (n) => Number(n || 0).toFixed(2).replace('.', ',');
    const fmtQtd = (n) => Number(n || 0).toFixed(3).replace('.', ',');

    (prod.ingredients || []).forEach((ing) => {
      const ingCost = (Number(ing.qty) || 0) * (Number(ing.unitPrice) || 0);
      rows.push([
        prod.name,
        ing.name,
        fmtQtd(ing.qty),
        ing.unit || 'kg',
        fmtNum(ing.unitPrice),
        fmtNum(ingCost),
        fmtNum(totals.operational),
        fmtNum(totals.box),
        fmtNum(totals.cmvTotal),
        fmtNum(totals.grandTotal)
      ]);
    });
  });

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + rows.map((r) => r.join(';')).join('\n');
  const link = document.createElement('a');
  link.setAttribute('href', encodeURI(csvContent));
  link.setAttribute('download', 'produtos_cmv_calcula_pizza.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (typeof showToast === 'function') {
    showToast('Arquivo CSV de produtos e CMV exportado!', 'success');
  }
}

function triggerCsvImport() {
  const input = document.getElementById('csvImportInput');
  if (input) {
    input.value = '';
    input.click();
  }
}

function parseBrNumber(str) {
  if (!str) return 0;
  const cleaned = String(str).replace('R$', '').trim().replace(/\./g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

function handleCsvImport(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const text = String(e.target.result || '').replace(/^\uFEFF/, '');
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        throw new Error('CSV vazio');
      }

      const separator = lines[0].includes(';') ? ';' : ',';
      const grouped = new Map();

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(separator).map((c) => c.trim());
        const prodName = cols[0] || 'Produto Importado';
        const ingName = cols[1] || 'Ingrediente';
        const qty = parseBrNumber(cols[2]);
        const unit = (cols[3] || 'kg').toLowerCase() === 'un' ? 'un' : 'kg';
        const unitPrice = parseBrNumber(cols[4]);
        const opCost = parseBrNumber(cols[6]);
        const boxCost = parseBrNumber(cols[7]);

        if (!grouped.has(prodName)) {
          grouped.set(prodName, {
            id: `prod-${Date.now()}-${i}`,
            name: prodName,
            operationalCost: opCost > 0 ? opCost : 10.00,
            boxCost: boxCost > 0 ? boxCost : 2.15,
            ingredients: []
          });
        }

        const currentProd = grouped.get(prodName);
        if (ingName.toLowerCase() === 'caixa') {
          if (unitPrice > 0) currentProd.boxCost = unitPrice;
        } else {
          currentProd.ingredients.push({
            name: ingName,
            qty,
            unit,
            unitPrice
          });
        }
      }

      const importedList = Array.from(grouped.values());
      if (importedList.length > 0) {
        cmvProducts = [...importedList, ...cmvProducts];
        saveCmvProducts();
        loadProductIntoDraft(importedList[0].id);
        renderCmvModule();
        if (typeof showToast === 'function') {
          showToast(`${importedList.length} produto(s) importado(s) do CSV!`, 'success');
        }
      }
    } catch (err) {
      console.error(err);
      if (typeof showToast === 'function') {
        showToast('Erro ao importar CSV. Verifique o formato do arquivo.', 'error');
      }
    }
  };
  reader.readAsText(file, 'UTF-8');
}

document.addEventListener('DOMContentLoaded', () => {
  loadCmvProducts();
});