# Changelog

## [0.9.3](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.9.2...wera-admin-v0.9.3) (2026-12-28)


### Bug Fixes

* December 27 review ([bd637c1](https://github.com/wera-jobs/wera-admin/commit/bd637c1cfff023b2b4f60f83a8246a2e51ca42f7))
* **traffic:** show dashes until the numbers arrive ([#132](https://github.com/wera-jobs/wera-admin/issues/132)) ([79f05a6](https://github.com/wera-jobs/wera-admin/commit/79f05a655e2cb68322610b15b227cfe40c3344c3))

## [0.9.2](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.9.1...wera-admin-v0.9.2) (2026-12-24)


### Bug Fixes

* **alerts:** keep the levels this device saved ([6b87c37](https://github.com/wera-jobs/wera-admin/commit/6b87c37c1f1c959d3ed02ec45d4d05897267855e)), refs [#122](https://github.com/wera-jobs/wera-admin/issues/122)
* **audit:** name authenticator, report and alert actions ([93ac760](https://github.com/wera-jobs/wera-admin/commit/93ac760ac722eef14beef07acc8496d59b2ba682)), refs [#123](https://github.com/wera-jobs/wera-admin/issues/123)
* **console:** a way back from Delete, and no reload on the first visit ([d09fd0d](https://github.com/wera-jobs/wera-admin/commit/d09fd0da70587a1cdf530beea42c888208c33ea4)), refs [#125](https://github.com/wera-jobs/wera-admin/issues/125)
* second batch from the December 23 audit ([3c46a91](https://github.com/wera-jobs/wera-admin/commit/3c46a91f827034e121cac37d83b369463550400e))
* **users:** count extension use as activity ([7639a70](https://github.com/wera-jobs/wera-admin/commit/7639a701416f723c07d1ba1016c2a4cce19db701)), refs [#124](https://github.com/wera-jobs/wera-admin/issues/124)

## [0.9.1](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.9.0...wera-admin-v0.9.1) (2026-12-24)


### Bug Fixes

* December audit, batch 1 ([35b57a2](https://github.com/wera-jobs/wera-admin/commit/35b57a245c63ed2b47544c228c259a0e45b8b324))
* **deps:** update es-toolkit past its prototype pollution advisory ([4ec7007](https://github.com/wera-jobs/wera-admin/commit/4ec7007941fb879599da6528cf7230cf1a47e8f5)), refs [#121](https://github.com/wera-jobs/wera-admin/issues/121)

## [0.9.0](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.8.1...wera-admin-v0.9.0) (2026-12-12)


### Features

* admin console review: email preview, light default, contrast, charts, alerts ([b5596e6](https://github.com/wera-jobs/wera-admin/commit/b5596e6d0c1174a0c641d3b2b724be28e5bcb9c3))
* **layout:** put the theme toggle in the top bar, and open in light mode ([29a5c78](https://github.com/wera-jobs/wera-admin/commit/29a5c78870d1d4258e8ab925656c219b89ecfac8)), closes [#104](https://github.com/wera-jobs/wera-admin/issues/104)


### Bug Fixes

* **a11y:** focus and scroll lock for the account dialog, roles for status marks ([da2557a](https://github.com/wera-jobs/wera-admin/commit/da2557a5f3b0d727945e6b8331430b6a6a054935)), closes [#112](https://github.com/wera-jobs/wera-admin/issues/112)
* **alerts:** show many problem reports as one row, most urgent alerts first ([b777527](https://github.com/wera-jobs/wera-admin/commit/b7775275d1d8c39ef8204354822595720d31637f)), closes [#108](https://github.com/wera-jobs/wera-admin/issues/108)
* **charts:** keep day labels apart and the last one whole on every chart ([3d454f3](https://github.com/wera-jobs/wera-admin/commit/3d454f3583b8816b195814d286b8d26f93aa55c7))
* **charts:** use the console's mono font, local dates, legends ([0eb5ea7](https://github.com/wera-jobs/wera-admin/commit/0eb5ea7247698ad26d111d067e893e87e9d0ce54)), closes [#110](https://github.com/wera-jobs/wera-admin/issues/110)
* **companies:** a search placeholder that fits a phone ([c95354b](https://github.com/wera-jobs/wera-admin/commit/c95354b9eddf9ea17666d9504984b7bf3b7e2eb3))
* **companies:** keep the page's tab title, name industries, page the waiting list ([8de070a](https://github.com/wera-jobs/wera-admin/commit/8de070a25ce44cdd2cd9d0882c93efc1ed6ef43d)), closes [#106](https://github.com/wera-jobs/wera-admin/issues/106)
* **deps:** bump the production group with 2 updates ([2b35141](https://github.com/wera-jobs/wera-admin/commit/2b35141d38a80b49bd51d0c56d482ef8a4628f93))
* **deps:** bump the production group with 2 updates ([dc0bfdc](https://github.com/wera-jobs/wera-admin/commit/dc0bfdce533a5a509c71739821c1c017729bade9))
* **email:** show template previews without a white flash ([6b688fb](https://github.com/wera-jobs/wera-admin/commit/6b688fbe5e34b5041e9e7c7581844806de5dc93a)), closes [#103](https://github.com/wera-jobs/wera-admin/issues/103)
* **email:** show the preview in the console's theme, with a light/dark switch ([5fdabdb](https://github.com/wera-jobs/wera-admin/commit/5fdabdb8742eced6bd96b0b65f662f5794d89877))
* **format:** show money in dollars and cents ([1004665](https://github.com/wera-jobs/wera-admin/commit/1004665731859d9ec654a0c7300f802069fe7ab1)), closes [#109](https://github.com/wera-jobs/wera-admin/issues/109)
* **runs:** put each run's date over its time so the axis fits a phone ([e54f8e2](https://github.com/wera-jobs/wera-admin/commit/e54f8e245159ca919fc29acffaa133695f892e06))
* **runs:** read long runs in hours, date each run, refresh fast during a run ([9bf4ef7](https://github.com/wera-jobs/wera-admin/commit/9bf4ef7dcda10c26c6a0e480cabad5963bcc3532)), closes [#107](https://github.com/wera-jobs/wera-admin/issues/107)
* **theme:** meet 4.5:1 contrast for small text in both themes ([9a61ee4](https://github.com/wera-jobs/wera-admin/commit/9a61ee44606408d7852af3e6c3b75bb95e7c522e)), closes [#105](https://github.com/wera-jobs/wera-admin/issues/105)
* **ui:** one period picker, name Usage's periods, show $0 budgets as AI off ([885994c](https://github.com/wera-jobs/wera-admin/commit/885994c48c127b4cfacd246f23a1fff534f97392)), closes [#111](https://github.com/wera-jobs/wera-admin/issues/111)

## [0.8.1](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.8.0...wera-admin-v0.8.1) (2026-12-05)


### Bug Fixes

* **deps:** bump the production group across 1 directory with 4 updates ([c57b1ab](https://github.com/wera-jobs/wera-admin/commit/c57b1ab7eb3dc43011e558fca33c0c8fe4e6593a))

## [0.8.0](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.7.0...wera-admin-v0.8.0) (2026-12-05)


### Features

* **companies:** list companies still waiting for a job board ([c5a4f07](https://github.com/wera-jobs/wera-admin/commit/c5a4f07f3fb6c3c0112ebfa1bf930997a2968687))
* **companies:** list companies still waiting for a job board ([6bb5ec2](https://github.com/wera-jobs/wera-admin/commit/6bb5ec218c0712f44b28ecd138e887259b331416))

## [0.7.0](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.6.0...wera-admin-v0.7.0) (2026-12-05)


### Features

* alerts, authenticator sign-in, phone layout, installable app and Android APK ([e36eab3](https://github.com/wera-jobs/wera-admin/commit/e36eab3d8016053d954595294fb54b0c3fc80b00))
* **alerts:** an Alerts page, and phone alerts by Web Push ([7b67d55](https://github.com/wera-jobs/wera-admin/commit/7b67d5570950a9c874480669728f2f41b476a156)), closes [#87](https://github.com/wera-jobs/wera-admin/issues/87)
* **android:** a sideloadable Android app for the console ([5ab8398](https://github.com/wera-jobs/wera-admin/commit/5ab8398b31fa0ca54e3560eabe599e39f798d726)), closes [#88](https://github.com/wera-jobs/wera-admin/issues/88)
* **auth:** sign in with an authenticator code after the password ([112cf5a](https://github.com/wera-jobs/wera-admin/commit/112cf5af05fc93955113af2384bc8b21437552e2)), closes [#85](https://github.com/wera-jobs/wera-admin/issues/85)
* **nginx:** serve the console at admin.wera-jobs.com behind Cloudflare Access ([198d347](https://github.com/wera-jobs/wera-admin/commit/198d347c2822f636efad5d908868bd855cb642d1)), closes [#85](https://github.com/wera-jobs/wera-admin/issues/85)
* **overview:** list the server's alerts under Needs attention ([5c0e8b0](https://github.com/wera-jobs/wera-admin/commit/5c0e8b0fe38094fa46f86aefe50e4614dc76c646)), closes [#82](https://github.com/wera-jobs/wera-admin/issues/82)
* **pwa:** install the console as an app, with a shell-only service worker ([3e49b3e](https://github.com/wera-jobs/wera-admin/commit/3e49b3ea9e6f07c940b743ab4b7d34045973ef6c)), closes [#86](https://github.com/wera-jobs/wera-admin/issues/86)


### Bug Fixes

* **mobile:** tables fit a phone, and key lists become stacked rows ([58b42f8](https://github.com/wera-jobs/wera-admin/commit/58b42f8de769235205c76cd4807744771166a0ed)), closes [#81](https://github.com/wera-jobs/wera-admin/issues/81)

## [0.6.0](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.5.1...wera-admin-v0.6.0) (2026-11-28)


### Features

* Autofill quality page ([0599ab9](https://github.com/wera-jobs/wera-admin/commit/0599ab9a58bfb8685eb5ce154364054e8ee3edc8))
* the extension's nightly live test on Autofill quality ([444cf69](https://github.com/wera-jobs/wera-admin/commit/444cf6928d4b96920e3cd10ef6d89426c5dca666))

## [0.5.1](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.5.0...wera-admin-v0.5.1) (2026-11-22)


### Bug Fixes

* **deps:** bump lucide-react from 1.70.0 to 1.73.0 in the production group ([3546b69](https://github.com/wera-jobs/wera-admin/commit/3546b69444136912a27b7ccaba5ed8be7be59db1))


### Documentation

* **readme:** make README more concise and scannable ([1ceb5da](https://github.com/wera-jobs/wera-admin/commit/1ceb5da55f54c27039dfa90efeb500a55038447a))

## [0.5.0](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.4.0...wera-admin-v0.5.0) (2026-11-19)


### Features

* **overview:** warn on every page as AI spend nears the monthly cap ([e3262a7](https://github.com/wera-jobs/wera-admin/commit/e3262a7872f1fd26ec74f238ecdcc0b298578bce)), closes [#54](https://github.com/wera-jobs/wera-admin/issues/54)

## [0.4.0](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.3.1...wera-admin-v0.4.0) (2026-11-19)


### Features

* **reports:** read problem reports from the extension ([898d51c](https://github.com/wera-jobs/wera-admin/commit/898d51c2f34cf044f43ef40a0cf448bfe7fd94d6))

## [0.3.1](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.3.0...wera-admin-v0.3.1) (2026-11-11)


### Bug Fixes

* **deps:** bump the production group across 1 directory with 2 updates ([dc1ae73](https://github.com/wera-jobs/wera-admin/commit/dc1ae730f4fcdb43cdbcd31eeb45b2bacd195b46))
* **deps:** dependency updates from Dependabot ([89d140d](https://github.com/wera-jobs/wera-admin/commit/89d140d0ce3a408f714b0362eaf3bd97d32ea105))

## [0.3.0](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.2.6...wera-admin-v0.3.0) (2026-11-11)


### Features

* **traffic:** a page for site visitors, bounce rate and API requests ([5ddcb0b](https://github.com/wera-jobs/wera-admin/commit/5ddcb0bac53b199776658f0acb07e3304db8a5ce))


### Bug Fixes

* **traffic:** no signup rate past 100% ([78521a6](https://github.com/wera-jobs/wera-admin/commit/78521a622b893480036ad1a1613215985a99f962))

## [0.2.6](https://github.com/wera-jobs/wera-admin/compare/wera-admin-v0.2.5...wera-admin-v0.2.6) (2026-11-03)


### Bug Fixes

* **deps:** bump the production group with 3 updates ([#34](https://github.com/wera-jobs/wera-admin/issues/34)) ([5bca878](https://github.com/wera-jobs/wera-admin/commit/5bca878a9254e55bc114d9bced5a59f681b52624))


### Documentation

* **contributing:** say pull requests go to dev first ([#33](https://github.com/wera-jobs/wera-admin/issues/33)) ([790e6f8](https://github.com/wera-jobs/wera-admin/commit/790e6f89cf7ca46191082e4e815da0caadb0e44a))
* **readme:** point links at the wera-jobs org ([a8fe91b](https://github.com/wera-jobs/wera-admin/commit/a8fe91b70eb497163654a7c6142a2226a1ceac55))

## [0.2.5](https://github.com/jessechumo/wera-admin/compare/wera-admin-v0.2.4...wera-admin-v0.2.5) (2026-10-31)


### Bug Fixes

* **admin:** release staying open through a failed check ([473f4cc](https://github.com/jessechumo/wera-admin/commit/473f4cccfa1c07251d5de03963e47e00b0bd79fc))
* **admin:** stay open through a failed check and recover by itself ([2630c10](https://github.com/jessechumo/wera-admin/commit/2630c108288a7253b4f4c545a428ef3f81aa2dd7))


### Documentation

* **readme:** correct the stack, the networks nginx allows and the tags ([1efe26c](https://github.com/jessechumo/wera-admin/commit/1efe26ca09ba5e32cc475bfa9f63664909129aac))

## [0.2.4](https://github.com/jessechumo/wera-admin/compare/wera-admin-v0.2.3...wera-admin-v0.2.4) (2026-10-28)


### Bug Fixes

* **deps:** bump the production group with 2 updates ([#27](https://github.com/jessechumo/wera-admin/issues/27)) ([efa95ce](https://github.com/jessechumo/wera-admin/commit/efa95ce68e8cc61141adacf25de19b13a0b172e6))

## [0.2.3](https://github.com/jessechumo/wera-admin/compare/wera-admin-v0.2.2...wera-admin-v0.2.3) (2026-10-24)


### Bug Fixes

* **api:** say the server is not answering instead of showing a proxy's error page ([#24](https://github.com/jessechumo/wera-admin/issues/24)) ([02702df](https://github.com/jessechumo/wera-admin/commit/02702dfdbf8c8e92fc6dc69e8c59d63bc9b554fd))
* **deps:** bump the production group with 2 updates ([#18](https://github.com/jessechumo/wera-admin/issues/18)) ([9b49c6c](https://github.com/jessechumo/wera-admin/commit/9b49c6c695da7a1f3c7f45fb0d1e750b727e991e))

## [0.2.2](https://github.com/jessechumo/wera-admin/compare/wera-admin-v0.2.1...wera-admin-v0.2.2) (2026-10-22)


### Bug Fixes

* recover when a deploy replaces a page's code ([633ac73](https://github.com/jessechumo/wera-admin/commit/633ac730195d8d734fc88a92f09ed11f88bc86ab))
* recover when a deploy replaces a page's code ([51844a0](https://github.com/jessechumo/wera-admin/commit/51844a06baa00aeed77834ed53d5f32a05873308))

## [0.2.1](https://github.com/jessechumo/wera-admin/compare/wera-admin-v0.2.0...wera-admin-v0.2.1) (2026-10-19)


### Documentation

* add a contributing guide and editorconfig ([c2ec05a](https://github.com/jessechumo/wera-admin/commit/c2ec05a053be6bd8b1ca65987e68f8b71dc76155))
* **diagrams:** redraw the architecture diagrams in Excalidraw ([9deae9b](https://github.com/jessechumo/wera-admin/commit/9deae9bc7036a7a6c28115c09b6ad903ca5a2222))
* redraw architecture diagrams with logos and legends ([c7de3a2](https://github.com/jessechumo/wera-admin/commit/c7de3a2d07a5daf258f6ccbb1300a9002083c93d))
* redraw architecture diagrams with logos and legends ([8a8e57d](https://github.com/jessechumo/wera-admin/commit/8a8e57d51e0dc4c9c4b38ba86a1a7c1ec4b4ee52))

## [0.2.0](https://github.com/jessechumo/wera-admin/compare/wera-admin-v0.1.0...wera-admin-v0.2.0) (2026-10-17)


### Features

* the admin console ([24cb9b4](https://github.com/jessechumo/wera-admin/commit/24cb9b406ff49bbdb0f0d2accb412d79854ec30c))


### Bug Fixes

* **charts:** leave room for five-character axis labels ([6f1a68b](https://github.com/jessechumo/wera-admin/commit/6f1a68b3b4b512f2750d7e52e27d1c5f9089affc))
* **charts:** leave room for five-character axis labels ([2cdd1f1](https://github.com/jessechumo/wera-admin/commit/2cdd1f1ee65e700f393923a406bacafb65636542))
* **deps:** bump recharts to 3.10.1 ([127e34b](https://github.com/jessechumo/wera-admin/commit/127e34be884a9ce658263e3d44ec64cd22d5f05e))
* phone layout guard, React 19 / Vite 8, CI updates ([1a9e142](https://github.com/jessechumo/wera-admin/commit/1a9e142db86b4b0f79c95c1e050d378ea439d8ec))
* recharts 3 and usage charts in date order ([5b7ad87](https://github.com/jessechumo/wera-admin/commit/5b7ad87f7bd5809353dc8528f0cc46210df94ffb))
* **ui:** never let the page slide sideways on phones ([3737fe8](https://github.com/jessechumo/wera-admin/commit/3737fe81a7a6250135741b599a18a1272ebbd533))
* **usage:** draw the usage charts oldest day first, with readable labels ([3f08874](https://github.com/jessechumo/wera-admin/commit/3f0887452fcc5f568ce434d0621b58f20b5ce853))
