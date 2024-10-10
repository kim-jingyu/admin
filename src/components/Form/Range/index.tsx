import React, { useState, useMemo, useEffect } from 'react'
import { RadioGroup } from '@headlessui/react'
// import { classNames } from 'components/uiUtils'

// if clicked color change

const Progress = ({ startValue = 0, endValue }) => {
    const diff = endValue - startValue;
    return (
        <div className="bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="bg-indigo-500 dark:bg-indigo-400 h-2 relative" role="progressbar" style={{ left: `${startValue}%`, width: `${diff}%` }}></div>
        </div>
    )
}

const Pointer = ({ initialValue = 0, upperLimit = 100, lowerLimit = 0, onValueChanged = (value: number) => { } }) => {
    const [value, setValue] = useState(initialValue);

    useEffect(() => {
        setValue(initialValue);
    }, [initialValue])

    const handleDragStart = (e: any) => {
        const blankCanvas: any = document.createElement('canvas')
        blankCanvas.style.opacity = '0'; // work
        e.dataTransfer?.setDragImage(blankCanvas, 0, 0);
        document.body?.appendChild(blankCanvas); // 투명 캔버스를 생성하여 글로벌 아이콘 제거
        e.dataTransfer.effectAllowed = "move"; // 크롬의그린 + 아이콘 제거
    }

    const handleDragOver = (e: any) => {
        e.preventDefault();
    }

    const handleDragEnd = (e: any) => {
        // remove blank canvas
        const blankCanvas = document.getElementById('blankCanvas');
        blankCanvas?.remove();
    }

    const handleDrag = (e: any) => {
        const rect = e.currentTarget.parentElement.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const width = rect.right - rect.left;
        const percent = (x / width) * 100;
        onPercentChanged(percent);
    }

    const handleTouchMove = (e: any) => {
        const rect = e.currentTarget.parentElement.getBoundingClientRect();
        const x = e.touches[0].clientX - rect.left;
        const width = rect.right - rect.left;
        const percent = (x / width) * 100;
        onPercentChanged(percent);
    }

    const onPercentChanged = (percent: number) => {
        if (percent < lowerLimit || percent > upperLimit) return;
        setValue(percent);
        onValueChanged(percent);
    }

    return (
        <div className="rangePointer ring-indigo-500 dark:ring-indigo-400 ring-2 absolute left-1/2 top-1/2 w-4 h-4 -mt-2 -ml-2 flex items-center justify-center bg-white rounded-full shadow cursor-pointer hover:scale-110 active:ring transition-transform"
            style={{ left: `${value}%` }}
            draggable={true}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDrag={handleDrag}
            onTouchMove={handleTouchMove}
        >
            <div className="w-1.5 h-1.5 bg-indigo-500 dark:bg-indigo-400 rounded-full ring-1 ring-inset ring-slate-900/5"></div>
        </div>
    )
}

export const Range = ({
    initialFrom = 15,
    initialTo = 85,
    onFromChanged = (value: number) => { },
    onToChanged = (value: number) => { },
}) => {
    const [from, setFrom] = useState(initialFrom);
    const [to, setTo] = useState(initialTo);

    useEffect(() => {
        setFrom(initialFrom);
        setTo(initialTo);
    }, [initialFrom, initialTo])

    const handleFromChanged = (value: number) => {
        if (value > to) return;
        setFrom(value);
        onFromChanged(value);
    }

    const handleToChanged = (value: number) => {
        if (value < from) return;
        setTo(value);
        onToChanged(value);
    }

    return (
        <div className="">
            <div className="bg-white border-slate-100 dark:bg-slate-800 dark:border-slate-500 border-b rounded-t-xl p-3">
                <div className="space-y-2">
                    <div className="relative">
                        <Progress startValue={from} endValue={to}></Progress>
                        <Pointer initialValue={from} upperLimit={to} onValueChanged={handleFromChanged}></Pointer>
                        <Pointer initialValue={to} lowerLimit={from} onValueChanged={handleToChanged}></Pointer>
                    </div>
                    <div className="flex justify-between text-sm leading-6 font-medium tabular-nums">
                        <div className="text-indigo-500 dark:text-slate-100">{Number(from).toFixed(2)}%</div>
                        <div className="text-slate-500 dark:text-slate-400">{Number(to).toFixed(2)}%</div>
                    </div>
                </div>
            </div>
        </div>
    )
}
