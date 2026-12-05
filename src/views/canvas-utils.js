export const DPR = Math.min(2, window.devicePixelRatio || 1);

export function fit(cv) {
  const rect = cv.getBoundingClientRect();
  const w = Math.max(1, Math.round((rect.width || cv.clientWidth || 300) * DPR));
  const h = Math.max(1, Math.round((rect.height || cv.clientHeight || 100) * DPR));
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  return { w, h };
}
