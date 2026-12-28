import { createHash } from 'node:crypto';

// Reviewed local web delta on top of the last pre-EEB commit. Keep a fixed
// expectation even for an uncommitted delivery and for mutated fixtures.
export const baseline = '1b5107b12a1f9ff92a138f99c5e9dd6e240440ba';
export const web = Object.freeze({
  "backend/README.md": "a9c90b5e14dc62bc5646a39b00412f96278c3377691a93df2e9bea6527af903b",
  "index.html": "004e333fe60b6e3afc774980a05748a2e9e4af25027ebe8e6e8c6a229ec54e23",
  "service-worker.js": "da31b4976b8d0909c0b5b732ae6e3e82609be4aec30e4ba1ad3a2ba31722eb3d",
  "app/styles/auth.css": "6879b2f9038deabc74ee55b0c1c5e4bf8344543cf286d9b03edfb0d5dd9c5836",
  "app/app.css": "bd372680c5ef7e0776a1f9711fca9cdcbea603b0fb22bf4b7bfc2a23ca4b0315",
  "app/styles/doctor.css": "6b88904dd27a0c7ec3fe941de6c72dcb332d4117c184d0dfdb69113df4ae2c64",
  "assets/js/main.js": "e6100045fe8f70aa4a3572dc7de5cebead9853a5bfaef905bebd98cb7c273359",
  "assets/js/boot-auth.js": "8a7aac4c4507b80cca0a4837a9fbc87261d7d93688a89b2a242820f6979dabb3",
  "app/modules/hub/index.js": "ef1b5394f1432f1cc1769b08de19cef37f64fa80cfa2130e34588baef072369a",
  "app/modules/doctor-stack/doctor/index.js": "9df5c8b50e08b903df6e1c01b052e3049b2f925355397783702a517db0377b45",
  "app/modules/doctor-stack/charts/index.js": "96a6dee7b2d1a6c378963c46dc628bd659ec87c207c038d826970a5180f6a0fa",
  "app/supabase/index.js": "34bc58e088ef3c8f413c5fa9541c19bc6d816c1ee03466e7fdc1d5f058650f6c",
  "app/supabase/auth/guard.js": "6d97f4417dc601f6a33714e979eced0e45d68e30ee545eeec857f386edf9c3a7",
  "app/supabase/auth/index.js": "868d7a9be3c08da552389bee7ac49ee67d4fe2f6f10e24542c3c21f0380f09d9",
  "app/supabase/api/select.js": "c095de3c035cfbf799bd951674d1ec230e72b9553f3b8b6e4068f8dd7b170904",
  "app/supabase/api/vitals.js": "3251227bf953321b3923348266ddd59a573825a549bfbd0a578943fb533bc470",
  "app/supabase/api/trendpilot.js": "045d9452010b9f9c895a17cc2556a3bc53780019a933e267e55d1c7346f37086",
  "app/supabase/api/system-comments.js": "d8e7c065b43c5e7c2451f3ed7326e84d3b781e6167699eb5417e5ccea72c0cf6",
  "app/supabase/api/intake.js": "8b23e446f94fdb57bfd2cf5704ff8b94d48ff591b0aa6430c3ef69a475815e07",
  "assets/js/data-local.js": "e343660205adbf6db0bcd521500dc3250b3f14ca8f42d9361644d6c5214d62a0",
  "app/modules/incidents/index.js": "e45858fb7204186b5328b9c75abe934620d4bd4e3de4be8a6e8acb9e18fdd7cd",
  "app/modules/profile/index.js": "db7271788441cc98d4949205febf15fbaa484b870e84382a4068006c51ea0a01",
  "app/supabase/api/notes.js": "7ba17fa48d4c84284515dbda795db1406a586d4eaa7a1a704f9f12b7f0f04be7",
  "app/supabase/api/push.js": "26e38da3b40a606be965841226fae978b3c645ed4b1597c76456f81aaa23247a",
  "app/modules/doctor-stack/doctor/activity-consumer-view.js": "6f0394eb59a471518988545929a1487b45dbc5c07c334e852d273a82268e7d60",
  "app/modules/vitals-stack/protein/index.js": "c61d650b5ac488a7e4906ce113b74b6b253d7285afda33af9d6f735b76b3ecfe",
  "app/modules/vitals-stack/vitals/body.js": "42aec52803ac34f5f29b49f52100a53f8000db735a2a7196d81dbc7b135257fe",
  "app/modules/vitals-stack/vitals/bp.js": "fc908f9000b8f304d1db5ca6786213bd67c974973ca322fa17ca3a9f3c673f7d",
  "app/modules/vitals-stack/vitals/lab.js": "d23388bbc3daedea7b1f13ae7d51ed1c2083b7d3950e5a4277bd5182d6bb26b1",
  "app/modules/vitals-stack/activity/v2/activity-product-controller.js": "01a5d42fa0de591b7ff1ad8b4dc3a1a2c382fc19a007a41dde516eba935c8e77",
  "app/modules/doctor-stack/doctor/corrections.js": "2bfc2098a620ef8039ce918119628545b527a4ead1b384e0836ea762139b8ab8",
  "sql/31_Single_Event.sql": "53e20789d9755abcba71424b2e3b1876d2cd2a5c908b996bf93e575d3d503b57",
  "sql/31_Single_Event_Rollback.sql": "614eae570753c6249877d0a38742b7ae78fee2426ddc5f39cc1e37add3158d4a",
  "sql/tests/31_Single_Event.sql": "abe22c481a18e6bb345508f881b24235cb17acd6afe9c4be5d3d5c1efa54ae04",
  "app/modules/vitals-stack/activity/v2/session-history.js": "58a71f09e830669a267d6ccaba58a8ccb71f6bfc8175d7150b01227ab0ce0394",
  "app/modules/vitals-stack/activity/v2/session-history-shell.js": "123b6e2b4806b1052553a2af3d37ce727c22a994685f1b3055299d431fb46a3a",
  "app/modules/vitals-stack/activity/v2/data-access.js": "c8d54c18b5af9d6d2efcaa72dd71482d0e1593b5515d09640705b5046ce1747c",
  "app/modules/vitals-stack/activity/v2/activity-product-controller.contract.test.js": "91af176367102f022631c4d5d2ff7fa90e32b7237d83c3b8207d64dc3c969adf",
  "app/modules/vitals-stack/activity/v2/session-history-final.contract.test.js": "9a554cba16e6f6fa225b6900d4e81c821e0f916055a89c801b9ae3dfc589c157",
  "app/modules/vitals-stack/activity/v2/data-access.contract.test.js": "f307638c3b6febbdd70314619c988f83830518cc913fbf405d4341ef1b2b2e80",
  "app/core/android-webview-auth-bridge.js": "122fe58f48b8cd5bba1e926cc5462ae4d6fbcda0a64744507d385d030a6c02a4",
  "app/modules/intake-stack/intake/index.js": "0caa15cd445c88a803d292e3b3219b9317f19cf955a7c02ffd25426a99573103",
  "app/modules/medical-events/index.js": "9181cce6523e28c15066ab1bc6b920bbb41d95f809e0eb31a49434e91d9344b7",
  "app/modules/vitals-stack/activity/v2/activity-consumer-final.contract.test.js": "ccb95db4e8b4758a1aa86f95fd641f2bd299b2aacaa7ef5f29ea790f1e174865",
  "app/modules/vitals-stack/activity/v2/isolation.contract.test.js": "a34acdb4e6ddcc2e69aa28692adafcdad3e8d03bc39f895c0800c942f6242292",
  "app/styles/medical-events.css": "adb9e2a88e2f01206dafd1b2943f53a52cea198a705815b40aa87ac799c71264",
  "app/supabase/api/medical-events.js": "1f8630856014bf60af0cd8aff73b648840eae11275fd885826e677ee2f3f4217",
  "app/supabase/api/reports.js": "64e1f64321ed251166045b8fc921240c8f5eac1d6f7482da5451a2b3637ec068",
  "app/supabase/auth/core.js": "bc911106f1744cedbc4a713332e1349ff98fa665f08ac0b0137016de6930bca8",
  "app/supabase/auth/ui.js": "632f4a83e592add73e5c8c78c7c0a0c65efd55a56b4cca03c31944930e713efd",
  "app/supabase/core/client.js": "f48391265ae21728a7790ffc0a55140fcb8e2a819d5436b26b411b175cc02e3c",
  "app/supabase/core/http.js": "f3e5b2323a1c26666a38ed65af952f40762af163fd7ac21210cee0287bf88627",
  "app/supabase/core/state.js": "075147fc669dba6d0a345888fee3d30c3bf520cd90d5d96e1f47273e461e3704",
  "app/supabase/realtime/index.js": "9029ec0bc0269e69c23c686e3c1aaf70e04b843b92bfb0c21d7a7e041b3211fa",
  "assets/img/Medical_events.svg": "193e8e1770e5c8bbd4fad966285462fd2e8ccdffdfa53e76194f7053530e5d75",
  "sql/32_Medical_Events.sql": "9d14bec3bf4690c292e6bc38eb0d8e690fcc61d1e4107a385b9d78625ce78493",
  "sql/32_Medical_Events_Rollback.sql": "9b014b653944f2572829ebae98b1c91dc4f78f57b148ea7829338affa87f5510",
  "sql/tests/32_Medical_Events.sql": "e0480a69a7b56424463e5e19ded24c3a29748e7815afb075cb1c4d2881a82d39",
  "sql/33_Report_Snapshot.sql": "d8e8bfd3d361fb5d7b05a82a0c0a7f90ff0326d96c37893ddccea09a7df1b2db",
  "sql/33_Report_Snapshot_Rollback.sql": "8316ae0397439069775ac9647d1910c48e8697fa6e143fc8fa6c645430e25a2b",
  "sql/tests/33_Report_Snapshot.sql": "e041a8b3d07ae9feb2d74d678494762edbd9c79c1c13d123f95289eea496f9ae",
  "backend/supabase/functions/midas-monthly-report/index.ts": "d10052b7195eaed58cd926643223becf3fe0886563d7c6ac522cc261f718a8d0",
  "backend/supabase/functions/midas-monthly-report/request-contract.ts": "4ad31e9b397feb13435619262390a7a2e6d8423ce97e70e76a723dbf07d84b6e",
  "backend/supabase/functions/midas-monthly-report/activity-handler-integration_test.ts": "502bb82efe578a07040ac148b7121d2b5aa7e8b3d31c92cecad6be59371cc2bf",
  "backend/supabase/functions/midas-monthly-report/report-sources.ts": "86e6de0530b7d4a30469d46483f28350471929da1b328c1c62d727038e9d1f4d",
  "backend/supabase/functions/midas-monthly-report/report-sources_test.ts": "8036302dc8ef71e81fbd72c2d46a66d9a9f636cf6211db74a8b2bf788e20f71f",
  "backend/supabase/functions/_shared/backend-auth-contract_test.ts": "66cfcfe0bf50d954248f1c6888b87995a3add9e126b954e2caf8b94d1bd47f7a",
  "backend/supabase/functions/midas-monthly-report/activity-report_test.ts": "5f694144c63aee320f2cb8496c22a4d65d501393abe14ccbda871bd576f3fb3e",
  "app/modules/doctor-stack/reports/index.js": "e9e2ab68f8ecdd11e48bb44108b86c08a2a0c3474704ef39f54772e6944724da"
});

export function verifyWeb(read) {
  for (const [file, hash] of Object.entries(web)) {
    const source = read(file).replace(/\r\n/g, '\n');
    if (createHash('sha256').update(source).digest('hex') !== hash) {
      throw new Error('CURRENT_SOURCE_BINDING: ' + file);
    }
  }
}
