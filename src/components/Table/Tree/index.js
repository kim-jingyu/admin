import _ from "lodash";
import { useTable } from "../Core";
import { useState } from "react";

const getExpandIcon = (isExpand) => isExpand ? (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
) : (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
)


const TreeRow = ({ fields, rows, depth = 0, defaultExpand = true }) => {
    const [expandMap, setExapndMap] = useState({});
    return (
        rows.map((row, rowIndex) => {
            let isExpand = expandMap[rowIndex] ?? defaultExpand;
            return (
                <>
                    <tr className="divide-x divide-gray-200">
                        {fields.map((fieldName, i) => {
                            return (
                                <td className={`whitespace-nowrap text-sm py-3 px-3 ext-gray-900`} key={`col_${i}`}>
                                    <div className="flex" style={{ paddingLeft: `${i === 0 ? depth * 10 : 0}px` }}>
                                        <div>
                                            {`${String(row[fieldName])}`}
                                        </div>
                                        <div className="h-5 w-5" hidden={i !== 0 || _.isNil(row.calls)} onClick={() => { setExapndMap({ ...expandMap, [rowIndex]: !isExpand }) }}>
                                            {getExpandIcon(isExpand)}
                                        </div>
                                    </div>
                                </td>
                            )
                        })}
                    </tr>
                    {isExpand && !_.isNil(row.calls) ? <TreeRow fields={fields} rows={row.calls} depth={depth + 1} defaultExpand={defaultExpand}></TreeRow> : ""}
                </>
            )
        }
        ))
}
const TreeTable = ({ data }) => {
    const table = useTable({ data: data });

    // const defaultColumnFields = _.isEmpty(tableData) ? [] : tableData.reduce((acc, elm) => (acc = _.uniqBy([...acc, ...Object.keys(elm)]), acc), []);
    return (
        <div className="align-middle">
            <div className="shadow ring-1 ring-black ring-opacity-5">
                <div className="max-h-[calc(100vh-150px)] overflow-y-auto bg-white">
                    <div className="px-4 sm:px-6 lg:px-8 -my-2 -mx-4 sm:-mx-6 lg:-mx-8 py-2 align-middle">
                        <table className="">
                            <thead className="bg-gray-50">
                                <tr className="divide-x divide-gray-200">
                                    {table.getFields().map((fieldName, i) => (
                                        <th scope="col" className="sticky top-0 z-10 border-b border-gray-300 bg-white bg-opacity-75 py-3.5 px-3 text-left text-sm font-semibold text-gray-900 backdrop-blur backdrop-filter"
                                            key={i}
                                            onClick={() => {
                                                // table.sortData(fieldName)
                                            }}>{fieldName}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-300">
                                {
                                    <TreeRow fields={table.getFields()} rows={table.getData()} defaultExpand={true}></TreeRow>
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TreeTable;
