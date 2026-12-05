import { $, app, showToast } from "../state.js";
import { L } from "./i18n.js";

export function initWorkspaceLayout() {
  const colLeft = document.querySelector(".col-left");
  const colMid = document.querySelector(".col-mid");
  const colRight = document.querySelector(".col-right");

  let cols = null;
  try { cols = JSON.parse(localStorage.getItem("mtp.v4.cols") || "null"); } catch {}
  const applyCols = c => {
    if (!c) return;
    document.documentElement.style.setProperty("--col-left", c.left + "px");
    document.documentElement.style.setProperty("--col-mid", c.mid + "px");
    document.documentElement.style.setProperty("--col-right", "1fr");
  };
  if (cols) applyCols(cols);

  document.querySelectorAll(".col-splitter").forEach(sp => {
    sp.addEventListener("pointerdown", e => {
      e.preventDefault();
      sp.classList.add("drag");
      document.body.classList.add("resizing");
      sp.setPointerCapture(e.pointerId);
      const startX = e.clientX;
      const lW = colLeft.getBoundingClientRect().width;
      const mW = colMid.getBoundingClientRect().width;
      const rW = colRight.getBoundingClientRect().width;
      const idx = +sp.dataset.split;
      const onMove = ev => {
        const dx = ev.clientX - startX;
        if (idx === 0) {
          const nl = Math.max(190, Math.min(lW + mW - 280, lW + dx));
          cols = { left: Math.round(nl), mid: Math.round(Math.max(280, lW + mW - nl)) };
        } else {
          cols = { left: Math.round(lW), mid: Math.round(Math.max(280, Math.min(mW + rW - 190, mW + dx))) };
        }
        applyCols(cols);
      };
      const onUp = () => {
        sp.classList.remove("drag");
        document.body.classList.remove("resizing");
        sp.removeEventListener("pointermove", onMove);
        sp.removeEventListener("pointerup", onUp);
        try { if (cols) localStorage.setItem("mtp.v4.cols", JSON.stringify(cols)); } catch {}
      };
      sp.addEventListener("pointermove", onMove);
      sp.addEventListener("pointerup", onUp);
    });
  });

  const allPanels = [...document.querySelectorAll("[data-panel-id]")];
  const defaultOrder = {
    left: [...colLeft.querySelectorAll("[data-panel-id]")].map(el => el.dataset.panelId),
    mid: [...colMid.querySelectorAll("[data-panel-id]")].map(el => el.dataset.panelId),
    right: [...colRight.querySelectorAll("[data-panel-id]")].map(el => el.dataset.panelId)
  };
  let savedOrder = null;
  try { savedOrder = JSON.parse(localStorage.getItem("mtp.v4.order") || "null"); } catch {}
  if (savedOrder) {
    const mount = (col, ids) => {
      if (!Array.isArray(ids)) return;
      for (const id of ids) { const el = allPanels.find(p => p.dataset.panelId === id); if (el) col.appendChild(el); }
    };
    mount(colLeft, savedOrder.left);
    mount(colMid, savedOrder.mid);
    mount(colRight, savedOrder.right);
  }
  const saveOrder = () => {
    const cur = {
      left: [...colLeft.querySelectorAll("[data-panel-id]")].map(el => el.dataset.panelId),
      mid: [...colMid.querySelectorAll("[data-panel-id]")].map(el => el.dataset.panelId),
      right: [...colRight.querySelectorAll("[data-panel-id]")].map(el => el.dataset.panelId)
    };
    try { localStorage.setItem("mtp.v4.order", JSON.stringify(cur)); } catch {}
  };

  let savedHeights = {};
  try { savedHeights = JSON.parse(localStorage.getItem("mtp.v4.heights") || "{}"); } catch {}
  const saveHeights = () => {
    const h = {};
    allPanels.forEach(p => { if (p.style.height) h[p.dataset.panelId] = Math.round(p.getBoundingClientRect().height); });
    try { localStorage.setItem("mtp.v4.heights", JSON.stringify(h)); } catch {}
  };

  const clearDropMarks = () => {
    allPanels.forEach(p => p.classList.remove("drop-before", "drop-after"));
    colLeft.classList.remove("drop-col-active");
    colMid.classList.remove("drop-col-active");
    colRight.classList.remove("drop-col-active");
  };

  allPanels.forEach(panel => {
    const pid = panel.dataset.panelId;
    panel.setAttribute("data-drop-label", L().dropInsert);
    if (savedHeights[pid]) { panel.style.flex = "0 0 auto"; panel.style.height = savedHeights[pid] + "px"; }

    const rsz = document.createElement("div");
    rsz.className = "rsz-handle";
    rsz.title = L().resizeTip;
    panel.appendChild(rsz);
    rsz.addEventListener("pointerdown", e => {
      e.preventDefault(); e.stopPropagation();
      rsz.classList.add("drag");
      rsz.setPointerCapture(e.pointerId);
      const startY = e.clientY, startH = panel.getBoundingClientRect().height;
      const onMove = ev => {
        panel.style.flex = "0 0 auto";
        panel.style.height = Math.round(Math.max(48, Math.min(window.innerHeight * 0.85, startH + (ev.clientY - startY)))) + "px";
      };
      const onUp = () => {
        rsz.classList.remove("drag");
        rsz.removeEventListener("pointermove", onMove);
        rsz.removeEventListener("pointerup", onUp);
        saveHeights();
      };
      rsz.addEventListener("pointermove", onMove);
      rsz.addEventListener("pointerup", onUp);
    });

    const head = panel.querySelector(".sec-head");
    const tools = document.createElement("span");
    tools.className = "panel-tools";
    const grip = document.createElement("span");
    grip.className = "drag-grip";
    grip.textContent = "⋮⋮";
    grip.title = L().dragTip;
    grip.draggable = true;
    tools.appendChild(grip);

    if (head) head.appendChild(tools);
    else {
      tools.style.cssText = "position:absolute;top:3px;right:5px;z-index:10;background:var(--surface);padding:1px 3px;border-radius:3px;border:1px solid var(--line);opacity:0.75;";
      panel.appendChild(tools);
    }

    grip.addEventListener("dragstart", e => {
      app.draggedPanel = panel;
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", pid);
      const rect = panel.getBoundingClientRect();
      if (e.dataTransfer.setDragImage) e.dataTransfer.setDragImage(panel, Math.max(20, rect.width - 36), 14);
      requestAnimationFrame(() => panel.classList.add("is-dragging"));
    });
    grip.addEventListener("dragend", () => {
      panel.classList.remove("is-dragging");
      clearDropMarks();
      app.draggedPanel = null;
    });
    panel.addEventListener("dragover", e => {
      if (!app.draggedPanel || app.draggedPanel === panel) return;
      e.preventDefault(); e.stopPropagation();
      const rect = panel.getBoundingClientRect();
      const before = e.clientY < rect.top + rect.height / 2;
      allPanels.forEach(p => { if (p !== panel) p.classList.remove("drop-before", "drop-after"); });
      panel.classList.toggle("drop-before", before);
      panel.classList.toggle("drop-after", !before);
      colLeft.classList.toggle("drop-col-active", panel.parentElement === colLeft);
      colMid.classList.toggle("drop-col-active", panel.parentElement === colMid);
      colRight.classList.toggle("drop-col-active", panel.parentElement === colRight);
    });
    panel.addEventListener("dragleave", e => {
      if (!panel.contains(e.relatedTarget)) panel.classList.remove("drop-before", "drop-after");
    });
    panel.addEventListener("drop", e => {
      if (!app.draggedPanel || app.draggedPanel === panel) return;
      e.preventDefault(); e.stopPropagation();
      const rect = panel.getBoundingClientRect();
      const before = e.clientY < rect.top + rect.height / 2;
      clearDropMarks();
      panel.parentElement.insertBefore(app.draggedPanel, before ? panel : panel.nextSibling);
      saveOrder();
    });
  });

  [colLeft, colMid, colRight].forEach(col => {
    col.addEventListener("dragover", e => { if (!app.draggedPanel) return; e.preventDefault(); col.classList.add("drop-col-active"); });
    col.addEventListener("dragleave", e => { if (!col.contains(e.relatedTarget)) col.classList.remove("drop-col-active"); });
    col.addEventListener("drop", e => {
      if (!app.draggedPanel) return;
      e.preventDefault();
      clearDropMarks();
      col.appendChild(app.draggedPanel);
      saveOrder();
    });
  });

  $("resetLayoutBtn").addEventListener("click", () => {
    try { localStorage.removeItem("mtp.v4.cols"); localStorage.removeItem("mtp.v4.order"); localStorage.removeItem("mtp.v4.heights"); } catch {}
    document.documentElement.style.removeProperty("--col-left");
    document.documentElement.style.removeProperty("--col-mid");
    document.documentElement.style.removeProperty("--col-right");
    allPanels.forEach(p => { p.style.flex = ""; p.style.height = ""; });
    defaultOrder.left.forEach(id => { const el = allPanels.find(p => p.dataset.panelId === id); if (el) colLeft.appendChild(el); });
    defaultOrder.mid.forEach(id => { const el = allPanels.find(p => p.dataset.panelId === id); if (el) colMid.appendChild(el); });
    defaultOrder.right.forEach(id => { const el = allPanels.find(p => p.dataset.panelId === id); if (el) colRight.appendChild(el); });
    showToast(L().toastReset);
  });
}
