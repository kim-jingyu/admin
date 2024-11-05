import React from 'react';
import _ from 'lodash';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';
import AnnotationPlugin from 'chartjs-plugin-annotation';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler, AnnotationPlugin);

const exampleChartData = [
    { x: 1, y: 1 },
    { x: 2, y: 3 },
    { x: 3, y: 5 },
    { x: 4, y: 8 },
    { x: 5, y: 2 },
];

const exampleVerticalLines = [
    {
        x: 3.5,
        color: 'green',
    },
    {
        x: 2.8,
    },
]

const exampleHorizontalLines = [
    {
        y: 3.5,
    }
]

export default ({ title = "Chart.js Line Chart", chartData = exampleChartData, verticalLines = exampleVerticalLines, horizontalLines = exampleHorizontalLines, incompleteDown = false, incompleteUp = false, xMin = undefined, xMax = undefined }) => {

    const xMinValue = Math.min(...chartData.map((elm) => elm.x));
    const xMaxValue = Math.max(...chartData.map((elm) => elm.x));
    const xMinVLines = Math.min(...verticalLines.map((elm) => elm.x));
    const xMaxVLines = Math.max(...verticalLines.map((elm) => elm.x));
    const xRange = xMaxValue - xMinValue;
    const xMinView = xMin ?? Math.min(xMinVLines, xMinValue) - xRange * 0.1;
    const xMaxView = xMax ?? Math.max(xMaxVLines, xMaxValue) + xRange * 0.1;
    const yMinView = 0;
    // const yMaxView = Math.max(...chartData.filter((elm) => elm.x > xMin).filter((elm) => elm.x < xMax).map((elm) => elm.y)) * 1.1;
    const filtered = chartData.filter((elm) => elm.x > xMin).filter((elm) => elm.x < xMax);
    const found = _.first(chartData);
    const maxFromFiltered = Math.max(...filtered.map((elm) => elm.y)) * 1.1;
    const yMaxView = !_.isEmpty(filtered) ? maxFromFiltered : found?.y * 2;

    const vLines: any = verticalLines.map((elm) => ({
        type: 'line',
        mode: 'vertical',
        scaleID: 'x',
        value: elm.x,
        borderColor: elm.color ?? 'blue',
        borderWidth: 1,
    }));

    const hLines: any = horizontalLines.map((elm) => ({
        type: 'box',
        xScaleID: 'x',
        yScaleID: 'y',
        xMin: xMinView,
        xMax: xMaxView,
        yMin: 0,  // your line position
        yMax: elm.y,  // make this close to yMin to look like line
        backgroundColor: 'rgba(0, 0, 255, 0.3)',  // fill color with transparency
        borderColor: 'rgba(0, 0, 255, 0.3)',  // border color
        borderWidth: 0,  // border width
    }))

    const options: any = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: {
                type: 'linear',
                position: 'bottom',
                min: xMinView,
                max: xMaxView,
                ticks: {
                    stepSize: 0.1,
                    callback: (value, index, values) => {
                        return Number(value).toFixed(2);
                    }
                }
            },
            y: {
                type: 'linear',
                position: 'left',
                // min: Math.min(...chartData.map((elm) => elm.y)),
                min: yMinView,
                max: yMaxView,
            },
        },
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: title,
            },
            annotation: {
                annotations: [
                    ...vLines,
                    ...hLines,
                ],
            },
        },
    };

    const data: any = {
        datasets: [
            {
                label: 'V3 Price',
                items: [],
                backgroundColor: 'red',
                borderWidth: 0,
                pointRadius: 0,
            },
            {
                label: 'V3 Liquidity',
                data: chartData,
                stepped: 'before',
                fill: true, // Need Register Filler
                backgroundColor: 'rgba(255, 0, 0, 0.3)',
                borderColor: 'rgba(255, 0, 0, 0.3)',
                borderWidth: 0,
                pointRadius: 0,
            },
        ],
    };



    if (incompleteDown) {
        const leftBox: any = {
            type: 'box',
            xScaleID: 'x',
            yScaleID: 'y',
            xMin: xMaxValue,
            xMax: xMaxView,
            yMin: yMinView,
            yMax: yMaxView,  // make this close to yMin to look like line
            backgroundColor: 'rgba(0, 0, 0, 0.3)',  // fill color with transparency
            borderColor: 'rgba(0, 0, 0, 0.3)',  // border color
            borderWidth: 0,  // border width
        }
        const annotations: any = options.plugins.annotation.annotations;
        annotations.push(leftBox);
        // options.plugins.annotation.annotations.push(leftBox)
    }
    if (incompleteUp) {
        const rightBox: any = {
            type: 'box',
            xScaleID: 'x',
            yScaleID: 'y',
            xMin: xMinView,
            xMax: xMinValue,
            yMin: yMinView,  // your line position
            yMax: yMaxView,  // make this close to yMin to look like line
            backgroundColor: 'rgba(0, 0, 0, 0.3)',  // fill color with transparency
            borderColor: 'rgba(0, 0, 0, 0.3)',  // border color
            borderWidth: 0,  // border width
        }
        const annotations: any = options.plugins.annotation.annotations;
        annotations.push(rightBox);
    }
    if (horizontalLines.length > 0) {
        data.datasets.push(
            {
                label: 'V2 Price',
                items: [],
                backgroundColor: 'blue',
                borderWidth: 0,
                pointRadius: 0,
            }
        )
    }
    if (horizontalLines.length > 0) {
        data.datasets.push(
            {
                label: 'V2 Liquidity',
                items: [],
                backgroundColor: 'rgba(0, 0, 255, 0.3)',
                borderWidth: 0,
                pointRadius: 0,
            }
        )
    }
    return (
        <div style={{height:"40vh"}}>
            <Line options={options} data={data} />
        </div>
    );
};
