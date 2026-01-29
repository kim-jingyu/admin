import papagoIcon from 'assets/logo/papago.png';
import IconButton from 'components/Form/Button/Icon';
import _ from 'lodash';
import React from 'react';

interface ShortFieldViewerProps {
	field: string;
	value: string | null | undefined;
	withPapago?: boolean;
	label?: string;
}

const ShortFieldViewer = ({ field, value, withPapago = false, label }: ShortFieldViewerProps) => {
	if (_.isNil(field) || _.isNil(value)) {
		return null;
	}
	return (
		<div className="flex flex-col space-y-2">
			<div key="name">
				<div className="flex justify-between items-end mb-[1.5px]">
					<h1 className="font-semibold text-sm">{label || field}</h1>
				</div>
				<div className="shadow-sm ring-1 ring-inset ring-gray-300 w-full rounded-md">
					<div className="relative px-2 py-1.5 flex justify-between items-center">
						{
							<>
								<div className="w-full min-w-0">
									<div className="overflow-auto text-sm" style={{ whiteSpace: 'pre-wrap' }}>
										{value}
									</div>
								</div>
								{withPapago && (
									<div className="absolute top-[4px] right-[6px]">
										<IconButton
											paddingClassName="p-[2px]"
											classNames="align-sub"
											onButtonClicked={() => {
												window.open(
													`https://papago.naver.com/?sk=ko&tk=ja&hn=0&st=${encodeURIComponent(value)}`,
													'newWindow',
													'width=600, height=800, toolbar=no, menubar=no, scrollbars=no, resizable=no, location=no, directories=no, status=no',
												);
											}}
										>
											<div className="size-6">
												<img
													src={papagoIcon}
													alt="번역"
													className="w-6 h-6"
												/>
											</div>
										</IconButton>
									</div>
								)}
							</>
						}
					</div>
				</div>
			</div>
		</div>
	);
};

export default ShortFieldViewer;
