import { ImageResponse } from "next/og";
import { createElement } from "react";

type RoutineIconOptions = {
  size: number;
  maskable?: boolean;
};

export function routineIconResponse({
  size,
  maskable = false,
}: RoutineIconOptions): ImageResponse {
  const markSize = Math.round(size * (maskable ? 0.56 : 0.66));

  return new ImageResponse(
    createElement(
      "div",
      {
        style: {
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#14161b",
        },
      },
      createElement(
        "svg",
        {
          width: markSize,
          height: markSize,
          viewBox: "0 0 24 24",
          fill: "none",
        },
        createElement("path", {
          d: "M19.5 13A7.5 7.5 0 1 1 12 5.5",
          fill: "none",
          stroke: "#f2f3f6",
          strokeWidth: 2.4,
          strokeLinecap: "round",
        }),
        createElement("path", {
          d: "M12 5.5c.4-2.6 2.6-4 5.6-3.6.4 3-1 5.2-3.6 5.6-.9.1-1.6-.2-2-.6-.3-.4-.1-1 0-1.4Z",
          fill: "#a895ff",
        }),
        createElement("circle", { cx: 12, cy: 12.5, r: 2, fill: "#f2f3f6" }),
      ),
    ),
    {
      width: size,
      height: size,
    },
  );
}
