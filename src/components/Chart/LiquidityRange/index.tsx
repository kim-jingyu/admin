import React, { useState, useRef, useMemo, useCallback } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler, Interaction, InteractionModeFunction } from 'chart.js';
import { Chart, getDatasetAtEvent, getElementAtEvent, getElementsAtEvent } from 'react-chartjs-2';
import AnnotationPlugin from 'chartjs-plugin-annotation';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler, AnnotationPlugin);

const chartAreaBorderPlugin = {
    id: 'chartAreaBorder',
    beforeDraw(chart, args, options) {
        const { ctx, chartArea: { left, top, width, height } } = chart;
        ctx.save();
        ctx.strokeStyle = options.borderColor;
        ctx.lineWidth = options.borderWidth;
        ctx.setLineDash(options.borderDash || []);
        ctx.lineDashOffset = options.borderDashOffset;
        ctx.strokeRect(left, top, width, height);
        ctx.restore();
    }
};

const createFillBox = (from = 0, to = 1, color = "rgba(0,0,0,0.3)") => ({
    type: 'box',
    xScaleID: 'x',
    yScaleID: 'y',
    xMin: from,
    xMax: to,
    yMin: 0,
    yMax: 1,  // make this close to yMin to look like line
    backgroundColor: color,  // fill color with transparency
    borderColor: color,  // border color
    borderWidth: 0,  // border width
    width: 10
})

const defaultOptions = {
    interactive: true,
    scales: {
        x: {
            type: 'linear',
            display: false,
            min: 0,
            max: 1,
        },
        y: {
            type: 'linear',
            display: false,
        },
    },
    plugins: {
        legend: {
            display: false,
        },
        chartAreaBorder: {
            borderColor: 'indigo',
            borderWidth: 2,
        },
    },
    events: ['click', 'mousedown', 'mouseup'],
    // interaction: {
    //     mode: 'nearest',
    // }
}

export const useLiquidityRange = ({ initialFrom = 0.2, initialTo = 0.7 }) => {
    const chartRef = useRef<ChartJS>(null);
    const [from, setFrom] = useState(initialFrom);
    const [to, setTo] = useState(initialTo);
    const [fromIsSelected, setFromIsSelected] = useState(false);
    const [toIsSelected, setToIsSelected] = useState(false);
    const xMinView = 0;
    const xMaxView = 1;

    const fromVLine: any = {
        type: 'line',
        mode: 'vertical',
        scaleID: 'x',
        value: from,
        borderColor: fromIsSelected ? 'red' : 'blue',
        borderWidth: 1,
    };
    const toVLine: any = {
        type: 'line',
        mode: 'vertical',
        scaleID: 'x',
        value: to,
        borderColor: toIsSelected ? 'red' : 'blue',
        borderWidth: 1,
    };

    const leftBox: any = createFillBox(xMinView, from, "rgba(0,0,0,0.3)");
    const centerBox: any = createFillBox(from, to, "rgba(0,0,255,0.3)");
    const rightBox: any = createFillBox(to, xMaxView, "rgba(0,0,0,0.3)");

    const options: any = {
        ...defaultOptions,
    };

    const data: any = {
        datasets: [],
    };

    options.plugins.annotation = {
        annotations: {
            fromVLine,
            toVLine,
            leftBox,
            centerBox,
            rightBox,
        },
    };

    const onMouseDown = (event) => {
        console.log("MOUSE DOWN", event)
        const target = event.target as any;
        const width = target.offsetWidth;
        const xPos = event.clientX - target.offsetLeft;
        const position = xPos / width;
        const chart = chartRef.current;
        console.log(chart, event);
        const distanceFrom = Math.abs(from - position);
        const distanceTo = Math.abs(to - position);
        if (distanceFrom < distanceTo) {
            setFromIsSelected(true);
        } else {
            setToIsSelected(true);
        }
    }


    const onMouseMove = (event) => {
        console.log("MOUSE MOVE", event)

        if (fromIsSelected) {
            const target = event.target as any;
            const width = target.offsetWidth;
            const xPos = event.clientX - target.offsetLeft;
            const position = xPos / width;
            setFrom(position);
            // onFromChanged(position);
        } else if (toIsSelected) {
            const target = event.target as any;
            const width = target.offsetWidth;
            const xPos = event.clientX - target.offsetLeft;
            const position = xPos / width;
            setTo(position);
            // onToChanged(position);
        }
    }

    const onMouseUp = (event) => {
        setFromIsSelected(false);
        setToIsSelected(false);
    }

    return {
        LiquidityRange: () => <Chart
            type="line"
            options={options}
            data={data}
            height={20}
            plugins={[chartAreaBorderPlugin]}
            ref={chartRef}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onTouchStart={onMouseDown}
            onTouchMove={onMouseMove}
            onTouchEnd={onMouseUp}
            style={{ touchAction: "none" }}
        />,
        from,
        setFrom,
        to,
        setTo,
    }
};

