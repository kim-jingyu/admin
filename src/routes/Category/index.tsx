import { URI } from 'common/path';
import CategoryEditor from 'pages/Category/Editor';
import CategoryList from 'pages/Category/List';
import CategorySort from 'pages/Category/List/sort';
import React from 'react';
import { Route, Routes } from 'react-router-dom';
import CategoryTranslationPage from 'pages/Category/Editor/categoryTranslationPage';
import AttributeTypeListPage from 'pages/Category/List/attributeTypeListPage';
import AttributeValueListPage from 'pages/Category/List/attributeValueListPage';
import AttributeTypeEditorPage from 'pages/Category/Editor/attributeTypeEditorPage';
import AttributeValueEditorPage from 'pages/Category/Editor/attributeValueEditorPage';
import MeasurementFieldListPage from 'pages/Category/List/measurementFieldListPage';
import MeasurementValueListPage from 'pages/Category/List/measurementValueListPage';
import MeasurementFieldEditorPage from 'pages/Category/Editor/measurementFieldEditorPage';
import MeasurementValueEditorPage from 'pages/Category/Editor/measurementValueEditorPage';
import AttributeCategoryListPage from '../../pages/Category/List/AttributeCategoryListPage';
import AttributeCategoryEditorPage from '../../pages/Category/Editor/AttributeCategoryEditorPage';

export default () => (
	<Routes>
		<Route
			path={URI.LIST}
			element={<CategoryList />}
		></Route>
		<Route
			path={URI.SORT}
			element={<CategorySort />}
		></Route>
		<Route
			path={URI.EDITOR}
			element={<CategoryEditor />}
		>
			<Route
				path=":categoryId"
				element={<CategoryEditor />}
			></Route>
		</Route>
		<Route path={'translation' + URI.EDITOR}>
			<Route
				path=":categoryId"
				element={<CategoryTranslationPage />}
			></Route>
		</Route>
		<Route
			path={'/attributes/types'}
			element={<AttributeTypeListPage />}
		></Route>

		<Route path={'/attributes/types' + URI.EDITOR}>
			<Route
				index
				element={<AttributeTypeEditorPage />}
			></Route>
			<Route
				path=":id"
				element={<AttributeTypeEditorPage />}
			></Route>
		</Route>
		<Route
			path={'/attributes/values'}
			element={<AttributeValueListPage />}
		></Route>
		<Route path={'/attributes/values' + URI.EDITOR}>
			<Route
				index
				element={<AttributeValueEditorPage />}
			></Route>
			<Route
				path=":id"
				element={<AttributeValueEditorPage />}
			></Route>
		</Route>
		<Route
			path={'/measurements/fields'}
			element={<MeasurementFieldListPage />}
		></Route>
		<Route path={'/measurements/fields' + URI.EDITOR}>
			<Route
				index
				element={<MeasurementFieldEditorPage />}
			></Route>
			<Route
				path=":id"
				element={<MeasurementFieldEditorPage />}
			></Route>
		</Route>
		<Route
			path={'/measurements/values'}
			element={<MeasurementValueListPage />}
		></Route>
		<Route path={'/measurements/values' + URI.EDITOR}>
			<Route
				index
				element={<MeasurementValueEditorPage />}
			></Route>
			<Route
				path=":id"
				element={<MeasurementValueEditorPage />}
			></Route>
		</Route>
		<Route
			path={'/attributes/categories'}
			element={<AttributeCategoryListPage />}
		></Route>
		<Route path={'/attributes/categories' + URI.EDITOR}>
			<Route
				index
				element={<AttributeCategoryEditorPage />}
			></Route>
			<Route
				path=":attributeCategoryId"
				element={<AttributeCategoryEditorPage />}
			></Route>
		</Route>
	</Routes>
);
