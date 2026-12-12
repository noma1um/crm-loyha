import React, { useEffect, useRef } from "react";

export default function AnalyticsCanvas({ data }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      const width = rect.width;
      const height = rect.height;

      ctx.clearRect(0, 0, width, height);

      const padLeft = 48;
      const padRight = 24;
      const padTop = 26;
      const padBottom = 38;

      const chartW = width - padLeft - padRight;
      const chartH = height - padTop - padBottom;

      const maxVal = Math.max(...data.map((d) => d.revenue)) * 1.18;

      // Grid lines & Y-axis labels
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";

      const gridSteps = 4;
      for (let i = 0; i <= gridSteps; i++) {
        const val = (maxVal / gridSteps) * i;
        const y = padTop + chartH - (val / maxVal) * chartH;

        ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + chartW, y);
        ctx.stroke();

        ctx.fillStyle = "#6B7280";
        ctx.fillText(`${val.toFixed(0)}M`, padLeft - 10, y);
      }

      const stepX = chartW / (data.length - 1 || 1);
      const points = data.map((item, idx) => ({
        x: padLeft + idx * stepX,
        y: padTop + chartH - (item.revenue / maxVal) * chartH,
        ...item,
      }));

      // Gradient area fill
      const areaGrad = ctx.createLinearGradient(0, padTop, 0, padTop + chartH);
      areaGrad.addColorStop(0, "rgba(255, 85, 0, 0.32)");
      areaGrad.addColorStop(1, "rgba(255, 85, 0, 0.0)");

      ctx.beginPath();
      ctx.moveTo(points[0].x, padTop + chartH);
      points.forEach((p, idx) => {
        if (idx === 0) {
          ctx.lineTo(p.x, p.y);
        } else {
          const prev = points[idx - 1];
          const cpX = (prev.x + p.x) / 2;
          ctx.bezierCurveTo(cpX, prev.y, cpX, p.y, p.x, p.y);
        }
      });
      ctx.lineTo(points[points.length - 1].x, padTop + chartH);
      ctx.closePath();
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // Main glowing orange curve
      ctx.beginPath();
      points.forEach((p, idx) => {
        if (idx === 0) {
          ctx.moveTo(p.x, p.y);
        } else {
          const prev = points[idx - 1];
          const cpX = (prev.x + p.x) / 2;
          ctx.bezierCurveTo(cpX, prev.y, cpX, p.y, p.x, p.y);
        }
      });
      ctx.strokeStyle = "#FF5500";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Data nodes & X-axis labels
      points.forEach((p) => {
        // Outer glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 85, 0, 0.22)";
        ctx.fill();

        // Point circle
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#FF5500";
        ctx.stroke();

        // Value label above point
        ctx.font = "600 11px 'JetBrains Mono', monospace";
        ctx.fillStyle = "#F3F4F6";
        ctx.textAlign = "center";
        ctx.fillText(`${p.revenue}M`, p.x, p.y - 14);

        // Month label below axis
        ctx.font = "12px Inter, sans-serif";
        ctx.fillStyle = "#9CA3AF";
        ctx.fillText(p.month, p.x, padTop + chartH + 20);
      });
    };

    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [data]);

  return (
    <div className="w-full h-64 sm:h-72">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
