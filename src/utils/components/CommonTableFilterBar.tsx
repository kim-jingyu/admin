import React, { useEffect, useMemo, useState } from 'react';

type Option = { label: string; value: string };

type BaseField<T> = {
	key: keyof T & string;
	label: string;
	widthClassName?: string; // e.g. "w-64"
};

export type TextField<T> = BaseField<T> & {
	type: 'text';
	placeholder?: string;
	debounceMs?: number; // default 0
};

export type SelectField<T> = BaseField<T> & {
	type: 'select';
	options: Option[];
	placeholder?: string; // optional "전체" 같은 placeholder 텍스트
};

export type DateField<T> = BaseField<T> & {
	type: 'date';
};

export type ToggleField<T> = BaseField<T> & {
	type: 'toggle';
	trueLabel?: string;
	falseLabel?: string;
};

export type FilterField<T> = TextField<T> | SelectField<T> | DateField<T> | ToggleField<T>;

type Props<T extends Record<string, any>> = {
	/** 필터 UI 정의 */
	fields: FilterField<T>[];

	/** 초기값 */
	initialValue: T;

	/** 값이 바뀔 때마다(혹은 디바운스 후) 부모에 params 전달 */
	onChange?: (next: T) => void;

	/** "적용" 버튼 눌렀을 때 */
	onApply?: (value: T) => void;

	/** "초기화" 버튼 눌렀을 때 */
	onReset?: () => void;

	/** 적용/초기화 버튼 표시 여부 */
	showButtons?: boolean;

	/** 엔터키로 적용 */
	applyOnEnter?: boolean;

	className?: string;
};

/**
 * 공통 테이블 검색/필터 바
 * - fields 스펙 기반으로 input/select/date/toggle 렌더링
 * - 내부 state 관리
 * - onChange / onApply / onReset 제공
 */
export function CommonTableFilterBar<T extends Record<string, any>>(props: Props<T>) {
	const { fields, initialValue, onChange, onApply, onReset, showButtons = true, applyOnEnter = true, className } = props;

	const [value, setValue] = useState<T>(initialValue);

	// initialValue가 바뀌면 동기화 (페이지에서 초기화 시 유용)
	useEffect(() => {
		setValue(initialValue);
	}, [initialValue]);

	// 디바운스가 필요한 text 필드들 처리
	const textDebounceMap = useMemo(() => {
		const map = new Map<string, number>();
		fields.forEach((f) => {
			if (f.type === 'text' && f.debounceMs && f.debounceMs > 0) {
				map.set(f.key, f.debounceMs);
			}
		});
		return map;
	}, [fields]);

	useEffect(() => {
		if (!onChange) return;

		// 디바운스 text 필드가 하나라도 있으면, 그 필드는 디바운스로 onChange 호출
		// 나머지는 즉시 반영
		const debounceKeys = Array.from(textDebounceMap.keys());

		if (debounceKeys.length === 0) {
			onChange(value);
			return;
		}

		const timers: number[] = [];

		// 디바운스 키가 아닌 값 변화는 즉시 반영
		// (간단화를 위해: 전체 value를 디바운스 후에 한번 더 보내는 방식)
		// 즉시 한번 보내고
		onChange(value);

		// 디바운스 후 한번 더 보내서 최종 값을 확정
		const maxMs = Math.max(...debounceKeys.map((k) => textDebounceMap.get(k) ?? 0));
		const t = window.setTimeout(() => onChange(value), maxMs);
		timers.push(t);

		return () => timers.forEach((id) => window.clearTimeout(id));
	}, [value, onChange, textDebounceMap]);

	const patch = (key: keyof T & string, next: any) => {
		setValue((prev) => ({ ...prev, [key]: next }));
	};

	const handleApply = () => {
		onApply?.(value);
	};

	const handleReset = () => {
		setValue(initialValue);
		onReset?.();
		// reset 직후에도 바뀐 값 반영
		onChange?.(initialValue);
	};

	const onKeyDown: React.KeyboardEventHandler = (e) => {
		if (!applyOnEnter) return;
		if (e.key === 'Enter') {
			e.preventDefault();
			handleApply();
		}
	};

	return (
		<div className={className}>
			<div
				className="flex flex-wrap items-end gap-2"
				onKeyDown={onKeyDown}
			>
				{fields.map((f) => {
					const w = f.widthClassName ?? 'w-64';
					const commonLabel = <label className="text-xs text-gray-600">{f.label}</label>;

					if (f.type === 'text') {
						return (
							<div
								key={f.key}
								className={`flex flex-col gap-1 ${w}`}
							>
								{commonLabel}
								<input
									className="border rounded px-2 py-1 text-sm"
									placeholder={f.placeholder ?? ''}
									value={(value[f.key] ?? '') as any}
									onChange={(e) => patch(f.key, e.target.value)}
								/>
							</div>
						);
					}

					if (f.type === 'select') {
						const v = value[f.key];
						return (
							<div
								key={f.key}
								className={`flex flex-col gap-1 ${w}`}
							>
								{commonLabel}
								<select
									className="border rounded px-2 py-1 text-sm"
									value={v ?? ''}
									onChange={(e) => patch(f.key, e.target.value || null)}
								>
									<option value="">{f.placeholder ?? '전체'}</option>
									{f.options.map((opt) => (
										<option
											key={opt.value}
											value={opt.value}
										>
											{opt.label}
										</option>
									))}
								</select>
							</div>
						);
					}

					if (f.type === 'date') {
						return (
							<div
								key={f.key}
								className={`flex flex-col gap-1 ${w}`}
							>
								{commonLabel}
								<input
									className="border rounded px-2 py-1 text-sm"
									type="date"
									value={(value[f.key] ?? '') as any}
									onChange={(e) => patch(f.key, e.target.value || null)}
								/>
							</div>
						);
					}

					// toggle
					const current = Boolean(value[f.key]);
					return (
						<div
							key={f.key}
							className={`flex flex-col gap-1 ${w}`}
						>
							{commonLabel}
							<button
								type="button"
								className="border rounded px-2 py-1 text-sm"
								onClick={() => patch(f.key, !current)}
							>
								{current ? (f.trueLabel ?? 'ON') : (f.falseLabel ?? 'OFF')}
							</button>
						</div>
					);
				})}

				{showButtons && (
					<div className="flex gap-2">
						<button
							type="button"
							className="border rounded px-3 py-2 text-xs"
							onClick={handleApply}
						>
							적용
						</button>
						<button
							type="button"
							className="border rounded px-3 py-2 text-xs"
							onClick={handleReset}
						>
							초기화
						</button>
					</div>
				)}
			</div>
		</div>
	);
}
