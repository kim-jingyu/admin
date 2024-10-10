import { InputFormat } from "components/Form/Input";
import { Column } from "components/Table/Simple";
import { formatDate, formatDateTime, formatDollar } from "components/Table/Simple/presets";

export const columns: Column[] = [
    {
        field: "id",
        label: "Product ID",
        visible: true,
    },
    {
        field: "shopId",
        label: "Shop ID",
        visible: true,
        creatable: true,
        editable: true,
        format: InputFormat.NUMBER
    },
    {
        field: "categoryId",
        label: "Category ID",
        visible: true,
        creatable: true,
        editable: true,
        format: InputFormat.NUMBER
    },
    {
        field: "name",
        label: "Name",
        visible: true,
        creatable: true,
        editable: true,
    },
    {
        field: "description",
        label: "Description",
        visible: true,
        creatable: true,
        editable: true,
    },
    {
        field: "price",
        label: "Price",
        visible: true,
        creatable: true,
        editable: true,
        format: InputFormat.NUMBER,
        render: formatDollar,
        align: "right"
    },
    {
        field: "mainImageUrl",
        label: "Main Image URL",
        visible: true,
    },
    {
        field: "subImageUrls",
        label: "Sub Image URLs",
        visible: true,
    },
    {
        field: "detail",
        label: "Detail",
        visible: true,
    },
    {
        field: "createdAt",
        label: "Created At",
        visible: true,
        render: formatDateTime
    },
    {
        field: "updatedAt",
        label: "Updated At",
        visible: true,
        render: formatDateTime

    }
]