import React, { useEffect } from 'react'
import _ from 'lodash'
import { classNames } from 'components/uiUtils'
import { useNavigate, useLocation, useParams } from 'react-router-dom'
import Tab from './Tab'

const titleToPath = (title) => title.toLowerCase().replace(" ", "")

export default ({ children }) => {
    const { tabId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        if (!_.isArray(children)) children = [children];
        console.log("current tabId", tabId, children)
        if (_.isNil(tabId)) {
            if (!_.isNil(children[0])) {
                console.log("navigate to default", children[0].props.title, titleToPath(children[0].props.title));
                navigate(`${titleToPath(children[0].props.title)}`)
            }
        }
    }, [])

    const childrenProps = children.map((child) => child.props)
    const currentTab = _.find(children, (elm) => titleToPath(elm.props.title) === tabId);

    return (
        <div>
            <div className="overflow-scroll border-b border-gray-200">
                <nav className="flex" aria-label="Tabs">
                    {childrenProps.map((tab) => (
                        <label
                            key={tab.title}
                            className={classNames(
                                titleToPath(tab.title) === tabId
                                    ? 'border-indigo-500 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700',
                                'whitespace-nowrap border-b-2 py-3 px-7 text-sm font-medium'
                            )}
                            onClick={(() => { navigate(`${titleToPath(tab.title)}`) })}
                        >
                            {tab.title}
                        </label>
                    ))}
                </nav>
            </div>
            {currentTab}
        </div>
    )
}
