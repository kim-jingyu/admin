import _ from 'lodash';
import React, { Fragment, useState } from 'react'
import { Listbox, Transition } from '@headlessui/react'
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/20/solid'

const exampleItems: any = [
    {
        name: 'ETH',
        avatar: 'https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png',
    },
    {
        name: 'USDT',
        avatar: 'https://s2.coinmarketcap.com/static/img/coins/64x64/825.png',
    },
    {
        name: 'USDC',
        avatar: 'https://s2.coinmarketcap.com/static/img/coins/64x64/3408.png',
    },
    {
        name: 'XRP',
        avatar: 'https://s2.coinmarketcap.com/static/img/coins/64x64/52.png',
    },
    {
        name: 'DOGE',
        avatar: 'https://s2.coinmarketcap.com/static/img/coins/64x64/74.png',
    },
]

function classNames(...classes) {
    return classes.filter(Boolean).join(' ')
}

const Select = ({ items = exampleItems, selectedItem, onChange = (item) => { } }) => {

    return (
        <Listbox value={selectedItem} onChange={onChange}>
            {({ open }) => (
                <>
                    <div className="relative">
                        <Listbox.Button className="relative w-full cursor-default rounded-md bg-white py-1.5 pl-3 pr-10 text-left text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm sm:leading-6 hover:bg-gray-50">
                            <span className="flex items-center">
                                {selectedItem.avatar ? <img src={selectedItem.avatar} alt="" className="h-5 w-5 flex-shrink-0 rounded-full mr-3" /> : ""}
                                <span className="block truncate">{selectedItem.name}</span>
                            </span>
                            <span className="pointer-events-none absolute inset-y-0 right-0 ml-3 flex items-center pr-2">
                                <ChevronUpDownIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                            </span>
                        </Listbox.Button>

                        <Transition
                            show={open}
                            as={Fragment}
                            leave="transition ease-in duration-100"
                            leaveFrom="opacity-100"
                            leaveTo="opacity-0"
                        >
                            <Listbox.Options className="absolute z-20 mt-1 max-h-56 overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                {items.map((item, i) => (
                                    <Listbox.Option
                                        key={i}
                                        className={({ active }) =>
                                            classNames(
                                                active ? 'bg-indigo-600 text-white' : 'text-gray-900',
                                                'relative cursor-default select-none py-2 pl-3 pr-10'
                                            )
                                        }
                                        value={item}
                                    >
                                        {({ selected, active }) => (
                                            <>
                                                <div className="flex items-center">
                                                    {item.avatar ? <img src={item.avatar} alt="" className="h-5 w-5 flex-shrink-0 rounded-full" /> : ""}
                                                    <span
                                                        className={classNames(selected ? 'font-semibold' : 'font-normal', 'ml-3 block truncate')}
                                                    >
                                                        {item.name}
                                                    </span>
                                                </div>

                                                {selected ? (
                                                    <span
                                                        className={classNames(
                                                            active ? 'text-white' : 'text-indigo-600',
                                                            'absolute inset-y-0 right-0 flex items-center pr-4'
                                                        )}
                                                    >
                                                        <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                                    </span>
                                                ) : null}
                                            </>
                                        )}
                                    </Listbox.Option>
                                ))}
                            </Listbox.Options>
                        </Transition>
                    </div>
                </>
            )}
        </Listbox>
    )
}

export const useSelect = ({ items = exampleItems, initialSelectedIndex = 0 }) => {
    const [selectedItem, setSelectedItem] = useState(items[initialSelectedIndex] ?? { name: "Empty Data" })

    if (!_.isEmpty(items) && selectedItem.name === "Empty Data") {
        setSelectedItem(items[0]);
    }

    const onSelectedItemChanged = (item) => {
        setSelectedItem(item);
    };

    return {
        Select: () => <Select items={items} selectedItem={selectedItem} onChange={onSelectedItemChanged} />,
        selectedItem,
    };
}

export default Select;