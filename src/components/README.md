# 설치방법

이 모듈을 Submodule로 사용할 때 이 프로젝트 폴더에서 npm install을 할게 아니라 이 모듈을 사용하는 프로젝트에서 npm inastall을 해야 모듈이 충돌하지 않음

어차피 이 모듈을 import하는 곳에는 리엑트가 설치되어 있을것이고 이 모듈이 필요로하는 package들을 해당 프로젝트에서 설치하면 됨

# 필요 패키지

- bm-site-starter를 만들면서 정리함

```js
    "@headlessui/react": "^2.0.3",
    "@heroicons/react": "^2.1.3",
    "@types/react-datepicker": "^6.2.0",
    "@types/react-modal": "^3.16.3",
    "chart.js": "^4.4.2",
    "chartjs-plugin-annotation": "^3.0.1",
    "lightweight-charts": "^4.1.4",
    "moment-timezone": "^0.5.45",
    "react-chartjs-2": "^5.2.0",
    "react-datepicker": "^6.9.0",
    "react-modal": "^3.16.1",
    "react-router-dom": "^6.23.1",
```

- charting-library
  - libs/charting_library
  - public/charting_library
  - public/datafeeds

- 기본 컴포넌트들에 tailwind가 기본으로 적용하는 css를 사용하게 됨에따라 `require('@tailwindcss/forms')` 이걸 tailwind.config에 꼭 추가해줘야함