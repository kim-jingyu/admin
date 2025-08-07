import React, { useState } from "react";
import authClient from "apis/auth";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import _ from "lodash";
import { columns } from "../config";

interface FilterParams {
  page: number;
  limit: number;
}

const ProductStatisticsPage = () => {
  const [refreshKey, setRefreshKey] = useState(_.uniqueId());

  const fetchData = async (page: number = 1, limit: number) => {
    try {
      const params: FilterParams = {
        page,
        limit: 10,
      };
      const response = await authClient.get("/statistics/products", { params });
      return {
        items: response.data.data.items,
        page: response.data.data.page,
        total: response.data.data.total,
      };
    } catch (e) {
      console.error("[fetchData] error", e);
      return voidPagingTableData;
    }
  };

  return (
    <Card>
      <div className="p-3">
        <PageTitle>상품별 매출 통계</PageTitle>
        <PagingTable
          refreshKey={refreshKey}
          fetchData={fetchData}
          columns={columns}
          isCrudable={false}
          windowSize={50}
        />
      </div>
    </Card>
  );
};

export default ProductStatisticsPage;