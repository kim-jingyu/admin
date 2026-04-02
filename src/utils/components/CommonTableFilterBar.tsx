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
