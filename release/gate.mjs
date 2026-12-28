import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const encoder=new TextDecoder('utf-8',{fatal:true});
// Reviewed binary files: the hall of builds, share card and unmodified Fontsource OFL fonts (see site/fonts/OFL-NOTICES.txt).
const mediaPins={
  "site/wall/94dfac87205c-l.webp": "b91f0fd624a702393586177476ab3c2c13bd7e54952af37f6ae94422622e2d6a",
  "site/wall/94dfac87205c.webp": "d9a6e4fcec30801133d933c47ca000ddeb2d2573f50352bc2003ed6836e5440a",
  "site/wall/692c84d53492-l.webp": "cc99a898285a069193e3af15139bbc6db1f03a1f63b1b2cdf967d2d66c3106cd",
  "site/wall/692c84d53492.webp": "404d58972a5aad177b2396c9848fbb60fe1344e9591543485fc14fec94e74fc1",
  "site/wall/1c0b0eb57005-l.webp": "cbda817f111f01345d868a56d805d4df5f842c6cf10d14cf0a1eca5a092a4279",
  "site/wall/1c0b0eb57005.webp": "436ab41bd3e70268a7ca93398e42be4039266c95c7300647c9c25e571a2a8ffc",
  "site/wall/79872f5df896-l.webp": "e721a9feca791c858029570cfece7c9ff0e048da1daeeec709bef767fe22b06c",
  "site/wall/79872f5df896.webp": "f650d3a2afc3eb426f7573d688afcdc626b2b726480f5b72638ff526a226ea43",
  "site/wall/8c35fbfcce62-l.webp": "c0c21f74edf04b647a3a6987fd2c8cdb386e68301fd8e25f17063983c22563a4",
  "site/wall/8c35fbfcce62.webp": "78bd58cdf8a1ae323b2cdba9266ff3df3fa1712e44e0212e8687281040c7e5af",
  "site/wall/f117f7c36b49-l.webp": "7e0a1087730502fbad3b2c8f2eeb22b5198f45cbe30c43703dc0cb1036e1811c",
  "site/wall/f117f7c36b49.webp": "958deac378e81b3d79341b084f319875a0818bbb7ba532a406f7efc8df6db6ee",
  "site/wall/6b2627ebeaec-l.webp": "62b935c537b120e31e56f55a43e4db927736ea44a28f9af8116d9ba51a700393",
  "site/wall/6b2627ebeaec.webp": "45c560746ff917439a5a1005adac163c8f47c4ba111dc2e3714a2382a74ffb2b",
  "site/wall/b9d10a101efd-l.webp": "a81071b8ad61eb63a93c8ca62c653ab857cdc4fa4b1e591ed9b9a1f76abc76b9",
  "site/wall/b9d10a101efd.webp": "ba6fd74ae51cb6762b922b5eab730ea57d39d3ac7f62fcc0e8154d860ac1b604",
  "site/wall/f7102cb50591-l.webp": "c1dec218033d5cadece719075b3149771516268fbcbef781ee0b43d6a3c1031e",
  "site/wall/f7102cb50591.webp": "1c18422f413313d124c49451a36ed959ea8a0418263b54e8e4074b3015dc5dc2",
  "site/wall/8cc3a374a61f-l.webp": "e14e794a765aa728e241b375caa936f1c0f658177b4402c19dbe388fc2800d96",
  "site/wall/8cc3a374a61f.webp": "cd82abfd3be02479dbc9b6db4feae4ae2786783d3b7992f93952fbb7bc2cfdd9",
  "site/wall/45b78952f1df-l.webp": "3fe8d434748a7ac9c8ac333826cb2d70fdfcda2c6142c4b70575942d36a4700b",
  "site/wall/45b78952f1df.webp": "b03988b71c603980292274228dd294fd9e3a85519ce85dec35b91206f80ba1f4",
  "site/wall/623e16763cac-l.webp": "f6e84f6002848708ad62a2a96a74b4d69ae4c2dfa00074e7e4b7f38dac5ca69a",
  "site/wall/623e16763cac.webp": "d6876d408c467e2261b81bc3a2d482a575389cea9ac4e408b820a2f2d95e8181",
  "site/wall/6dc666b0d432-l.webp": "f457f2cf944bbaba55f7d6a18418f22f78a1de0544aa189c61cb10d0780dda5c",
  "site/wall/6dc666b0d432.webp": "ad0d2d84e0d8010c63886ccc0239f0b1300b236f87a09ddfe200c053d1a6b275",
  "site/wall/d47cc8462126-l.webp": "314e8e81e57f1fe7b00217d46f0eb8a9b1772a1c46bd113dbafa40652680f451",
  "site/wall/d47cc8462126.webp": "d143722969a05393b2ef5e68b3f2e739d446d9a4089df413b87758dc001d3d4b",
  "site/wall/b3217b4f9218-l.webp": "1275fa660094bcdccf2a3d0cb90ac306b9b178997e903f3cfc1ec48ce00c9bad",
  "site/wall/b3217b4f9218.webp": "0c29ffa7bb5c0ec44144d66f4d7a6f5fddc871de4aae7b845324299ceb7d999b",
  "site/wall/42090a73e0ba-l.webp": "a2a1b8dab2fed3207c7c6c335cecad079a49ae8847b30f18da448b256d57159f",
  "site/wall/42090a73e0ba.webp": "f4e2f401a99699610e0ed5928872fa222498bdc81b25096eea1f24905111b231",
  "site/fonts/archivo.woff2": "e3a28eade21a900c7155a247757f4b2834c07bb7ef07ad7efa55cebaac1e8f5e",
  "site/wall/07dace49ba2c-l.webp": "f8ebef8cd39ae9edcf4ec3159d94802f69f2aa4299b0ca6c9741ac621d777fca",
  "site/wall/07dace49ba2c.webp": "befd0a5d48298f92502c755799506e1b819860606e86f394c875416187616e8c",
  "site/wall/07e5f979a4ed-l.webp": "fac55c2f1728fe0621d044a81a1401caf414cd85de2adbb653a06b456919fe10",
  "site/wall/07e5f979a4ed.webp": "a9c3a43e1442b7ea217770b80c03b2754fdb4434ecd8919aece664b1ceb5c148",
  "site/wall/0ae7ea2d1e17-l.webp": "473f029fb1845b98163552d7c8d6ff973f4b66a56b94c044e136eec816c8fff5",
  "site/wall/0ae7ea2d1e17.webp": "b911686fef4db116c9f119e556dea847bef5173d1ed43983cb69f4d8289c82f2",
  "site/wall/0ec425dd4d6f-l.webp": "b5d44ba2c6de6c5555410e1f491375886310aac72f3d280629e64cdbe1b52184",
  "site/wall/0ec425dd4d6f.webp": "ccd7d59e55949cf2b4caec962f2f437199282818ed5fc11b4d76a3eec8862d02",
  "site/wall/0f75e9c157ec-l.webp": "05c2fe7dd5991c27807c1268564746d3b989ed42fa5850e09a87f797b94f8e49",
  "site/wall/0f75e9c157ec.webp": "cbc6b38e4fc7bd101a8d69fad1a7041120a935799dd9a8260d4e3e1d2f82725e",
  "site/wall/10542b72c0c7-l.webp": "bb361b7fe6af8c3359e2b529977ad716071f527859955593cdc4fdfbbce55377",
  "site/wall/10542b72c0c7.webp": "7339c956bdc3ab840eb770b9218e5989b1e6173ffb19182646e872e59152c840",
  "site/wall/12157e44aaa0-l.webp": "aeb1130e9d8a6ff31d30abaff9ff3347041144a8b2d4910bb5ca0437c3d9f4f9",
  "site/wall/12157e44aaa0.webp": "eddd923fb873baa8af7a1d9b10302049046ec04c6daf8b0516c5e1b0127338ef",
  "site/wall/13a8e41974e3-l.webp": "02f653c12d1e8a6163ad916b7831f05a404a544f355931128eb6c4432b64557a",
  "site/wall/13a8e41974e3.webp": "bc2f31a43cfad26d1c3b4a55db5001349ed7345733fc577e8fa56a5ff6618052",
  "site/wall/15066e097ac3-l.webp": "3523169ced158f6eb0d4f23f176bdd179b8b489c099108bb1d13caf231c22d49",
  "site/wall/15066e097ac3.webp": "d458bbfbd110bf702c67986564f5a0b5fd8082f56b58493c74c81d8623ff7716",
  "site/wall/249fe023d6d8-l.webp": "e7ce7d791dd60042928e68b41479f392711d10c52a9fa08ec5300394dcb9143f",
  "site/wall/249fe023d6d8.webp": "74d9d2f0f05632e67cc5f64e986afcb65337501a98985e20a389f07c8e3f9518",
  "site/wall/26015e7b8e0a-l.webp": "820fa4044fe2467e963ec9bd7a22b2bccaf10bb0c619869d53c05271fa97a40d",
  "site/wall/26015e7b8e0a.webp": "6ba9b104a665f3269f0c49edcf31ec46af2ef614a28a0643abd9693f55c548f7",
  "site/wall/2af9fb4dfed7-l.webp": "a0390d0156c6245be85b044d308645983a17fd8f63ca8c93dd61b544f938bd14",
  "site/wall/2af9fb4dfed7.webp": "65b639b1ebcb1c359849574f67d6d349bfd65cec77e74d237c3b2a45018535c9",
  "site/wall/2c226b1027ae-l.webp": "4b701090b8721aa505bb04f9c41cc48c7401855a8d362e2d1d74a449dfc3d45b",
  "site/wall/2c226b1027ae.webp": "c70b8922839f0a7c55e4492cc24b7b9a8436f26e7252e92fc9521d2a885ed9e9",
  "site/wall/2d8834439e32-l.webp": "65b186493ddb35c683aa1c914bdc6e455cac8c609d4a957a29015925426dea07",
  "site/wall/2d8834439e32.webp": "97778271e53ec1756c5c71a29f8c1cedcca0c73fe236f7571aced5ac3f9b5934",
  "site/wall/2dd9b0ea214b-l.webp": "da8aa7383c8f05580338513b938fc6e78081ada55ecc73619acfe1b76410bfe4",
  "site/wall/2dd9b0ea214b.webp": "19f69efb3ae5b1ac0262f91a4f101f939222d7046574717bebc55659b2901778",
  "site/wall/32439eccf8e6-l.webp": "9cc6da5e3a9720db31afd28df49eff30119e606167365ca97afe8ddd04e907d4",
  "site/wall/32439eccf8e6.webp": "c79331947ef1ab11da89b6624b5f6299d964aafd2f3ae9b292e047ea9c1768ff",
  "site/wall/32c5794c8218-l.webp": "de4d88e7ce20d221ff9ec5e69edadb09c86c9a7551c3ead5d19df907c3641426",
  "site/wall/32c5794c8218.webp": "2ac8cb2228c3bb2b41def2ea3ded25cbb46b12dd28b3120f40f0596703a2de34",
  "site/wall/33be8ed8e58a-l.webp": "33012568e007cbd53e940bb83c0ec64a8a82ac215502fdbcc99871f2719ae179",
  "site/wall/33be8ed8e58a.webp": "07bddcf7ace2ec9f09c845734dc9cef2bb8564974f97bb5dde1593c8c7328154",
  "site/wall/359e0d4af427-l.webp": "81797bfce03b3efd08cc69d2764ecfdf4674b086b1da01a3194341ea70d1708a",
  "site/wall/359e0d4af427.webp": "2f1517947b69ebf26249b9e5f6730394cfd9941005722c43e245bb237488b5ff",
  "site/wall/3f5469024f36-l.webp": "ad15b32211f60c9fde69243e0aae1309ed5f30a68f6b4d5cf751784be30d1c3f",
  "site/wall/3f5469024f36.webp": "d10b0c476622dcee3159f8cffa46c741c348224e538a89a8d65030635da8daa3",
  "site/wall/4112b3db5b4f-l.webp": "de2abe097d7f0de86d7d9a2dff4d38a2ceb33202762612c2bbd2191c1d7d791f",
  "site/wall/4112b3db5b4f.webp": "72c86fc8190bbec8cebf641ac34f0f42aeb9ae45efc9b121053c27bbc82c99ae",
  "site/wall/41a82fc77e5b-l.webp": "624db680ae40d13901c5360a986ef65c8d8c51f0cabfe0a7bd6f612ba1c49c01",
  "site/wall/41a82fc77e5b.webp": "99f87fc446832479e47d6bc50788b1b7010565a9d1d8b7c78c1ca1e03ed62548",
  "site/wall/44f3f9b295dd-l.webp": "e87e0abc3c1eb8ecf3a296571ff68b0372405fdc866a84ea335e3b4474ac34c0",
  "site/wall/44f3f9b295dd.webp": "29f572a7ed4cbbc5a1a02ed665bd866568c4aec5c66f8d7793984ba3939e3701",
  "site/wall/458e8224c41d-l.webp": "5846fc5c98259e54ee2410b7c29c95a4d049f86cd464a547820f1b9f7689bd0a",
  "site/wall/458e8224c41d.webp": "2ad8fac1679da46096a7de5e4e2e82bac287364479f64eec25a4f20255d1482d",
  "site/wall/45d2ecc1d14c-l.webp": "179ccff3edfa8a482b115e49c6f66133bfde0e77907363060839b4cd2e62b8e0",
  "site/wall/45d2ecc1d14c.webp": "3dd6bfe60afee0c5f06f9d23a43e53fb0102b6b59c4be1f490b0cf1276c6c753",
  "site/wall/4e41b0b6a537-l.webp": "43cf58d6ca041a9e877b71341666bcf16d6ccf82be8b34479e32e0d4ee2c1a56",
  "site/wall/4e41b0b6a537.webp": "82648b7c86bd7fb55edc83c18af09431de658ca41421757c9f9e48518ba945ae",
  "site/wall/501b9629a91b-l.webp": "f26ab5b49703a4b37cce20584352b042a6cdfc1529d155522c0e690ba88e06f4",
  "site/wall/501b9629a91b.webp": "79be41210b9764798ae8c40bba40db16c37fbd971cc3a0916af9a2005ac7d1d5",
  "site/wall/519dbb106e85-l.webp": "b263bc3f09feabd2566b8b8494082a960220b7d0e266826be372bd642cf92b30",
  "site/wall/519dbb106e85.webp": "a84df90ac8a52ca077c3ca1b9e36bfac5f43135014c0382107239177273c324c",
  "site/wall/53bd0c5918cf-l.webp": "4ff28d9e0e455095c6a111f94070197e9b9bea8c41b370a565667254f9f6718c",
  "site/wall/53bd0c5918cf.webp": "1b415f1025eeaf04b6c28fc5238e8ad71e26f64bd4a02d9b547bcc3ec491843d",
  "site/wall/5755b0b5617f-l.webp": "7c025752a7de82883892a58f873f7c8e36b67b1375b9263a280e134703762cf3",
  "site/wall/5755b0b5617f.webp": "3e6002b8a75d1e6fdb21503f7e3e171aaeb6eb9edd6ce292158a1c24a6a49369",
  "site/wall/5bd20531c9e6-l.webp": "57cd419af7866d3275c0abeb8d53f4dc27c5598784e182ba61953036356abcfc",
  "site/wall/5bd20531c9e6.webp": "6923f97de8313ccf716ef43e60c3c00211cc7236aff3714fe4f088d57e8450f1",
  "site/wall/60503739e58c-l.webp": "fa5e9f741f939027a5bb6e856af403649345045cac954b5732ef138aad330977",
  "site/wall/60503739e58c.webp": "9ace4a5fbd4d1ceb4238260a7a85ad7bec8a4953cbe2a626619f4d8126f62f97",
  "site/wall/63ba27b6dde8-l.webp": "58756cb700bade0c2f60c9ec2f9658942b1465fccfa23a4ac90ba45a9a37591c",
  "site/wall/63ba27b6dde8.webp": "2062ca9849d25a4bb4b9d3c532902e897037b548466e36e42468452e948eae24",
  "site/wall/660479635000-l.webp": "a8b1a7ff91c3d84cb1554fea8295e4bad36f5693f473fac7b571db17abd811af",
  "site/wall/660479635000.webp": "00b5ce92638be4d41ea98ff746b7f4d24c8413cdcb4f8e5767f5799015a2f0a4",
  "site/wall/6bc0aacf1999-l.webp": "24b167d18f1265ecda4fe4e9338b92d05ae4ef23756322867e1c5236b99da010",
  "site/wall/6bc0aacf1999.webp": "a5f9db5c259390169e1018ccd88b04953214c88b1ccca9775825db1d882598e5",
  "site/wall/6fac3f0b0ac1-l.webp": "da6e1de9b735e83d46885452c8d34bf677f19e13ef0f9969b0f9138c4c88aae7",
  "site/wall/6fac3f0b0ac1.webp": "1e385abf5b30b891e21d294897852c88b045b3d967c93f0eeaca3c16555c0a4b",
  "site/wall/710994f6c824-l.webp": "a7b3e50cfac41c352aec2c409992f67cb1a7c82b17bf2719daa6cde1e847932c",
  "site/wall/710994f6c824.webp": "b6efd2bdd7235bef5336157ade97ee009d0510e71cc6c0274845adf977141682",
  "site/wall/7887fc99b875-l.webp": "dee1963e38415a99d380945cb724e8bb8b63b7a888b310c14649a07dc7b98438",
  "site/wall/7887fc99b875.webp": "3df7ca21d73a639a2c06d57a1ec4028a2c98978f3689d1c503affe23bd2d77ce",
  "site/wall/789a07ff5583-l.webp": "017f9f3582aa59d3c3172c906e7c4102e95e909d85191f6ef4e5529e303db2fc",
  "site/wall/789a07ff5583.webp": "48aef1186d4d0036dd7f4a1783f35ef55459eb100fd026d73bcd63ccc6ffdf5a",
  "site/wall/7bdad25cc21d-l.webp": "5a9a9abd85e0915fc87c36cb3f2ca81d17275b66ae1a75ac42ed7f363ad0f6f5",
  "site/wall/7bdad25cc21d.webp": "a1e23a0d37a326c6acc66bee6a4992f1efbfd0d91550daec6e428437e5e3dccd",
  "site/wall/7f6659bdf5c5-l.webp": "9c9b840d03a518e1fde8ca29c11fec704e018200f90c151b3cf5598c021c1f90",
  "site/wall/7f6659bdf5c5.webp": "c6c7dfe68e083f84900b2f452211771a2c09034eb2fc5ca212d42de6b85448c2",
  "site/wall/7f681417f661-l.webp": "99bdaf72764ba3a0c0720ac17685514447bc2380470c8e41959ea0da2af68ff0",
  "site/wall/7f681417f661.webp": "8ba4be328323161b3bb3555b575bf16e51a2cbdcff23f91e7bd1d771ee194d47",
  "site/wall/8056f2491605-l.webp": "d6969e32f2eb34b2a695627eb4dc9a8feb59e347f632e5b039d6183ec659b850",
  "site/wall/8056f2491605.webp": "a05e1ff9e1b84035ae9f31ce0aad0212b1b1feab4c02e1006e68a882d521e771",
  "site/wall/83c05df978e7-l.webp": "1f42c6d2d60ee3b2b906eb77bd1e752933ad5d62a60a8a125df99f3e4ec63429",
  "site/wall/83c05df978e7.webp": "7bbe9f26307671719d30be10c274a79fb6f6d4c6778e8239c752f7e70ef64579",
  "site/wall/8465c52f1239-l.webp": "46df102a9b0f2e0000d311b1dc3a849adce0ec0483751655eb1a042ceffcb6ef",
  "site/wall/8465c52f1239.webp": "f90966879d6364dd5c307e68ea8cf298d5154c9af326ec3ec2efd126aa42a431",
  "site/wall/84f73764be6c-l.webp": "0b969a828bedbc65bb1e29824cf19ed540ccee04b5977033b73b32758191018e",
  "site/wall/84f73764be6c.webp": "af1f74fb19b1e11e3c572e709f332bc28ad4bfa2be5c5cde20a9259fe318228c",
  "site/wall/919f827e35a0-l.webp": "bf479b34de2cce4a3a75f02ed70a17d3fc5af6705033a1446f6d94e6437bfa7e",
  "site/wall/919f827e35a0.webp": "36be3209cdccdecb791cdc0349359d13f2172d4d79de2e66eed6ca7c23f23134",
  "site/wall/93f0849d76ec-l.webp": "36e8d5157080cead3d98afa6f0e2bd7b1d95a5053ae22eaa657aebffa2019d3d",
  "site/wall/93f0849d76ec.webp": "7d689a3e52e0d66b7758b8eb1f2669f563fc3b693055b5888bd9afc9b95e3e98",
  "site/wall/95786f71439f-l.webp": "8ac704452e2a369286ff1483b32cda476757a3a8bd00928737f3d2c1c9ba20e6",
  "site/wall/95786f71439f.webp": "f8b161a7afd01a9499a41755ba8e8e8253f044529bea50272042b953c6fe7e15",
  "site/wall/99cd4615f214-l.webp": "55dc82a41b9173c18df223a56d8206945015aea45376ac4f525757ceec918f1b",
  "site/wall/99cd4615f214.webp": "4043fcdb6da1d0206d8a737ce7c5c3786521e44359a4551296d46f087a21629d",
  "site/wall/9ab6b6ec5447-l.webp": "8436487f46e5547c92b4dc643c3a2d47be7ae9d5bd4f11a85c1d6d1d46459d85",
  "site/wall/9ab6b6ec5447.webp": "760292a95aa7a8ddb211300a50168e45d039535e39d999f0965a2916c4df1dd5",
  "site/wall/9cfb1a7ed33c-l.webp": "4c8f856322678d4409455253608d00480a722c012c892a91b6bacd97171048bb",
  "site/wall/9cfb1a7ed33c.webp": "30adea1ab263c7e7a9d2ce4ca1a6b08e10794aae6be3f986308ea722396617dc",
  "site/wall/9ecde606dcb4-l.webp": "baeeac244bfc33eab0e5ea46c6cb20d5cfb11a5484504eb7d4501bd42da78235",
  "site/wall/9ecde606dcb4.webp": "f4376fa13433d42b4bbffc6b9ad650774ea83f2541a501fe11221df3bd322969",
  "site/wall/a2133a6bd54c-l.webp": "716d5ab4673220074c7a3caba2aab4ea0483b617c0555b9f66ac1b8a4f5937e2",
  "site/wall/a2133a6bd54c.webp": "8ff1e1c7961deb73bcb5013329225170723d93e4ec19a4f1b7648923f126e6f7",
  "site/wall/a7115c6fb639-l.webp": "1d7ead4a7b2977b9c57f3b24f6fe0a1b6e370afb830978aa98eef65b4058d68d",
  "site/wall/a7115c6fb639.webp": "3a2a62a576ac750319242f194da794f200da72dd74c3877509d68169933f6e66",
  "site/wall/b44579e2641c-l.webp": "3ea9b3422d68136fc56a416c4b67b18938f7038822925ac7cb7bc92e31cb6672",
  "site/wall/b44579e2641c.webp": "542bd8734861fb07a64a199ad9628a8e10fe720a326967c3d6c7c8f2fcf1ea83",
  "site/wall/bdaeab87fbff-l.webp": "a33693d6a3eb269869513f1ac239cbadcda0610d11b827d83b0434da4ff24c8e",
  "site/wall/bdaeab87fbff.webp": "25952df039ee60f410c43c960b82edec3a3398eba1564e2c832c0429d58fdbf1",
  "site/wall/bff769ef4f38-l.webp": "0fdd819eb5f47dd196ea9f2e439ef23a9d669be2ca4489e31d33808b18751018",
  "site/wall/bff769ef4f38.webp": "3c56bad0aae721118abd6b8cd65f366067f080bb032ec486e4726241b047852d",
  "site/wall/c1c57543306d-l.webp": "308178af5f1da57225f0ef68c5c432df06735ae31dc6c8a09bbdae2dc10f8963",
  "site/wall/c1c57543306d.webp": "833950df59f29a4e5cd50f9d9da4e1b2ca5ffb3605fc4696c57df9301bc1fc60",
  "site/wall/c1ce0eb26488-l.webp": "0bd98a303cfe64cf7a49f219dcfb9b02d480eb3aff93337b30e5f412f06c8a40",
  "site/wall/c1ce0eb26488.webp": "7023e40f078889d6fe76becce022630fbe96a992d25315536d4a6b8b5476330b",
  "site/wall/c5b92f598e34-l.webp": "a4e6994f88aee81fd475e03b24f684f1b1cef51f2fb3c1777541aee5308d5752",
  "site/wall/c5b92f598e34.webp": "4123e5e3e83d82fc45326633f904261e57b90564312c53be0e4e5cd0b7edc64f",
  "site/wall/c6670dc1d848-l.webp": "d145e2b2f43a98048f4845553fe36d65e13f9d238dfe332f8446eba10e681ab9",
  "site/wall/c6670dc1d848.webp": "e1eed4a21dbc8d066c2e41d1160038e8d99e8cea8f2a4e8e899ca103c867155c",
  "site/wall/c779bc549987-l.webp": "f6119a95b4972508fad6999deebf35044765295761ac575c0c9606c38c19a133",
  "site/wall/c779bc549987.webp": "7f3413488d8b1e4b9a1753910e5e72b9c72b7ddd765545463a99db02205869b0",
  "site/wall/c7ed9b6a1326-l.webp": "43ee55084e8e22e3e71ab15f67f208699c0264bf42221ca88408e3a182ca48d6",
  "site/wall/c7ed9b6a1326.webp": "e601e7e17c3fa81a30e6866969e0147dbf70da764ba34549b48d0c8fa15938a4",
  "site/wall/c85a217853aa-l.webp": "51c503c04f12e21742dc57a8fd89469688719da76451c37d1763f7bbc6913e11",
  "site/wall/c85a217853aa.webp": "f6984c5c1081ccafd4d87bd1cc8fd7f025f69934bc27c3303700ad7b9f9df214",
  "site/wall/cae95ba8c273-l.webp": "c1b6e90af97f92138476e53bb86a408098d8915538cfb5a9364ea5db1443e557",
  "site/wall/cae95ba8c273.webp": "8d0a4affc50b930ac0035ace92ab862d51c59ad0c627b4e32fb9ff82e29440f3",
  "site/wall/ce18c7beff40-l.webp": "ca522dc0012c109bad490f495b16466461954ef816583d89807d0f39a3afbe21",
  "site/wall/ce18c7beff40.webp": "25404d0a24db0b2befc592dd8c0aac8d98d85262e10179c09d504efef499d17f",
  "site/wall/cf582ed5c807-l.webp": "acb8e0fae175f5d714fa45bf79f778f0d94bb1f2ce80f9f1e72fce4d46946071",
  "site/wall/cf582ed5c807.webp": "ae9c250b469ab61046ada3de35a55a1dcdb6491b95ba3cc21e734954289d53fd",
  "site/wall/d10376b5d480-l.webp": "85f7eb196b248cde9bfe980361cdc3612688fb9a52f695657b2b9ab2ee03cf07",
  "site/wall/d10376b5d480.webp": "2f15fd50934d9993fd3aaa4c5889d816933d0b0f103982b680a28e747b830b9f",
  "site/wall/d2fe6c7721c3-l.webp": "8cfb42c951fb90fa8e9140c14239830fa165f7fa0af25f3d64cfe62af25592d0",
  "site/wall/d2fe6c7721c3.webp": "f90f48342a0fe4fada860db4dfc7ee0033bc602077691246171baa1ea2f28088",
  "site/wall/d31d22c70ead-l.webp": "d6f3ba136e326360c9c819ceffc70002b3b61a7f7d934c5c5cb510581fd53720",
  "site/wall/d31d22c70ead.webp": "0aaf415a22c7fc162503574b687139db2e65afdb39acb5cbf8ead8a6cd773140",
  "site/wall/d465c068d0a7-l.webp": "5e7259597f372f42233e4638b3170209228781ea82389e2eca0400564227d7bd",
  "site/wall/d465c068d0a7.webp": "33fe54f06e131b3c41ecc86cf8e8bfd95d302bb2ab37419b1bc7f20002b3380d",
  "site/wall/d539430e675e-l.webp": "abf3e2dd29476891d952c08aadd4e54a2ce2386d33bd95cefdea2708cd71c479",
  "site/wall/d539430e675e.webp": "abad84f1cd8b9ffe5edf7c80734f369c1c2d48df7233f51ffcf3a6e2589205f1",
  "site/wall/d6b6273de973-l.webp": "f2eef1dd405f9dff0b9dbfb713e57a3a1e58410229340ee60a3973cc9fc2ae4f",
  "site/wall/d6b6273de973.webp": "9a4c58e45a34f4c0d3f5ff2f3af6479c1f4f44785254a0fa4197506d71ab60ec",
  "site/wall/d8106897acc5-l.webp": "04dc19efb2425ffd13f2e275234d4f1d2bd4aaa7f4604c66c1786c9445fc7844",
  "site/wall/d8106897acc5.webp": "3443fbce4dfe34ae3db5f31be9a8802f21defc247cde2e2f559c87547a76cdd2",
  "site/wall/da45b0523151-l.webp": "23e395b6545943b6d836910b71824a305f56a061350999edfaf3c6c22c1a4550",
  "site/wall/da45b0523151.webp": "a266a47a2bcdc1341f637ef7d2d393856d04ee2a4ed9b321d77111fc9085f27b",
  "site/wall/db431fc5c5b1-l.webp": "4be4071c1923d210aabdefe4d0d84b34faf26f4212de39ca7be527fcfc32ffc7",
  "site/wall/db431fc5c5b1.webp": "2d27ebcb64882b7e398e099cbc99f23b7f068ef3f0717a8527d0af1e37f16320",
  "site/wall/dd01df344266-l.webp": "1889745c7d5498d52b422169cc65d88e709e4c892767af0ba7ff90a629fefa1e",
  "site/wall/dd01df344266.webp": "406ee403bfd0ffa1349c911c37ded83de9f489e19cce0af221f95dbee93c8f1f",
  "site/wall/e360064d235a-l.webp": "a66b21d7eb87e9b2bd3ab9676c8cb7305bdeda5709fc4306c23c874ad009fbf2",
  "site/wall/e360064d235a.webp": "fff51178c1e001078ed00edd140860ab975a14df92fac50f6f7774e97170f366",
  "site/wall/e667525061ff-l.webp": "f9092a02fa1ec4b013addc58d2acbbfdbb98262513fb8560e5cc0c53c47f5632",
  "site/wall/e667525061ff.webp": "8973b6ee54c8e2bcf0c9a1133195f4fc4db79cb1ea75daa557aba13ac7a308a4",
  "site/wall/e6d6036d7c3f-l.webp": "ed7c5daf473d4f98cf36dfe0175e694acf329f6d521cf6a0e50dd71dfb573f9a",
  "site/wall/e6d6036d7c3f.webp": "04b30d3731e915444a3696b1c1bddb8436db876e9b15d9a85592f525f3ec2833",
  "site/wall/e9d95f70dd21-l.webp": "9f649b7aad443201ce8f1404d5930c8c0c6baf1c21365784c139c6d8592f913e",
  "site/wall/e9d95f70dd21.webp": "c3ea4095881080d53bc9b9e69a24ee41fe5a20eb3d80afd1e2c52e9bc3dcc404",
  "site/wall/eabd3274df59-l.webp": "4ed4a1bcf462c2d27e22f107277f8dba49c6d8a8f67274bb25ba695f42200a71",
  "site/wall/eabd3274df59.webp": "df281854f2e05590b3d5a7587a96f232a031ae738037c88a2e89a248404de0f5",
  "site/wall/eb02d0338edb-l.webp": "e4bae6dd7525d85b5517f6eabce3e3d0914088ab904183635dde6b4402a73e41",
  "site/wall/eb02d0338edb.webp": "fdb6db3799d6fc1674b9c4435366d258d78f69be7e37659847a8dcf063e8ae9e",
  "site/wall/edbd220d9f39-l.webp": "73a8485732df6ce0c3e13e644234c1787c38ceebd7cf195dfc4e19cf4e20cc53",
  "site/wall/edbd220d9f39.webp": "55a0adb8d03aadca91577cdf276d2aa358484078d7aa8130ae88b3b445e4a661",
  "site/wall/fcbdc5a88dda-l.webp": "82b7aec8b4566eb83b142d663d8eca7c5c7a66d250275b6a90c6c8f4e4dad663",
  "site/wall/fcbdc5a88dda.webp": "d92d2143d66251706943868fc6c525fd45c47f61433da203fa90943742344576",
  "site/fonts/builds/dm-sans-latin-wght-normal.woff2": "9fea608a947e67020c33cad9a6fe3d60c54119dfb8cff87768a8117a15ed7543",
  "site/fonts/builds/fraunces-latin-opsz-italic.woff2": "066710ce7ed235a339d3d6cdcc8b55c0bea5632232662d83aacea25852108271",
  "site/fonts/builds/fraunces-latin-opsz-normal.woff2": "7234ed860a9cc83045413c4faee63c960a8f2d1917adcf728119307d56e0d783",
  "site/fonts/builds/fraunces-latin-standard-italic.woff2": "066710ce7ed235a339d3d6cdcc8b55c0bea5632232662d83aacea25852108271",
  "site/fonts/builds/fraunces-latin-standard-normal.woff2": "7234ed860a9cc83045413c4faee63c960a8f2d1917adcf728119307d56e0d783",
  "site/fonts/builds/instrument-serif-latin-400-italic.woff2": "5a51946dfffa82972bc98745359c46761515641fda557c25116459a9f83da4a7",
  "site/fonts/builds/instrument-serif-latin-400-normal.woff2": "5eb09b5ac0e28b67c2f041c8ba6d244604ca0c0980d65912ab2d47fed84ddc31",
  "site/fonts/builds/inter-latin-wght-normal.woff2": "3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62",
  "site/fonts/builds/noto-sans-malayalam-malayalam-400-normal.woff2": "4b0f383b9ebf2e7ecc82a06dc5e40efec4bd6d7a4f1a090652028ab856412dfe",
  "site/fonts/builds/noto-sans-malayalam-malayalam-700-normal.woff2": "efa8853223b300f62694dd5bd36066742e9bb556297db983deae3e88329ea503",
  "site/fonts/builds/noto-sans-malayalam-malayalam-wght-normal.woff2": "c21d9e855daa5f1e3e8aeccc53fe469d98a7dc41abb4d85bd6d8574341559eec",
  "site/fonts/builds/noto-sans-tamil-supplement-tamil-supplement-400-normal.woff2": "55b531b1c55b2443d0452062680646a17027dc6862ce7ad493463c77982dccf0",
  "site/fonts/builds/noto-sans-tamil-tamil-wght-normal.woff2": "98e5b968b0e64d56a5833e1f8059453784190564ceeeda96613fd87282d3d8a1",
  "site/fonts/builds/noto-serif-malayalam-malayalam-wght-normal.woff2": "4bade43046fb1db739a55b1e08ef9b67f202b9f3033b4d6b2b7aef6a60cfd151",
  "site/fonts/builds/playfair-display-latin-wght-italic.woff2": "54af24bd0f911f0fd7399d5445ea2023ff501d6a69f2d728f1213072f977ab14",
  "site/fonts/builds/playfair-display-latin-wght-normal.woff2": "e0c764a8e9e1cce92163c55bac4b2ad6cd4cf8c696ce2289ab5c41565e65b7e2",
  "site/fonts/malayalam.woff2": "4b0f383b9ebf2e7ecc82a06dc5e40efec4bd6d7a4f1a090652028ab856412dfe",
  "site/fonts/tamil.woff2": "6b240e875a16a2e0c1c918f9927531c3bf27874768bdaef9f204da88270275c8",
  "site/wall/15bc9cd24aed-l.webp": "ffd2dc142b32392a394a385cf272d135d504a8a00f387ac9ed85b7abc4504541",
  "site/wall/15bc9cd24aed.webp": "7144c4be2b75d278aae93f59c5ea8b42682dda6adb1417bc2a5b7d6fb9903503",
  "site/wall/1cc9a07aeb20-l.webp": "7bedc1c739a99bdfb657a92a2c5b09420328041551b0560a6e10bd74d736d123",
  "site/wall/1cc9a07aeb20.webp": "778b046e3c48a2e2777eae3177745f62ae7bae5eb83ef122931f32d76bcc9618",
  "site/wall/3cc9f281a49a-l.webp": "99e3b5a2d4e26bbe215c9b86287b59948460775126c15459ebd011a7a3464708",
  "site/wall/3cc9f281a49a.webp": "060eb854c5fef708af026559234cb06547b4287eee70ae14c9534ee4d448a788",
  "site/wall/58f7f33d2ecf-l.webp": "13241546222f048f091eb6ac0481f9af0481a08ee0b8805efad508cc36f4666d",
  "site/wall/58f7f33d2ecf.webp": "6401f27b72fc008157809ee49f888c662ed3fa5b1e8c387cc7f36295ebd8353d",
  "site/wall/6c983e57ba78-l.webp": "2efddae6d3147915acf995c87e854de0ec0f679c5b18b6b1067f749e157ff123",
  "site/wall/6c983e57ba78.webp": "d5652e4f23a1b91add8b8633c7266f1bdc4220bffa5f5d774b42af9df5232184",
  "site/wall/78a5be397b22-l.webp": "dd0c48d8ca74f9e7e3e1448b2d1dc2230926c9c54e7db99de4d817606e90a868",
  "site/wall/78a5be397b22.webp": "c5479a671c57d4744dd32c6a084507db6f0ceded58f82196ecb83b2152dd8aff",
  "site/wall/8e2d7cf8d224-l.webp": "76c91245cd9d5da839e07dfdc0bfa89374beae8e53ebcb1fb3300a42e4f59341",
  "site/wall/8e2d7cf8d224.webp": "9ac8d494d29bfbeb6a42b0e0f700affe8fc08fe9d8fbd9c9085d411d1e1cfe31",
  "site/wall/c10592c6d311-l.webp": "a6b1078415813dd83b316c4f159698ea8ffd121ceeda1bf8dae7bd0e60287086",
  "site/wall/c10592c6d311.webp": "6d165f7382d24770633c14357a7a6d872620057185b7acf4d4f56c88df26f8dd",
  "site/wall/e08f5c3adcbf-l.webp": "89905394c9931011404e5ca4fa8c92662c5830b0f8959b8de5db25602395daf0",
  "site/wall/e08f5c3adcbf.webp": "5beada23bdab6d51f65b3ecdfb9953d3251c6b1ea4ab25f5d6f829365dba4b80",
  "site/share.png": "4ecbd2d8b31d67fa1ba882aec43e237f592d108bc8a6c9e51be39d24efa715de"
};
function safeFile(file,relative){
 const s=fs.lstatSync(file);
 assert.ok(s.isFile()&&s.nlink===1&&s.size<=8*1024*1024);
 assert.equal(fs.realpathSync.native(file).toLowerCase(),path.resolve(file).toLowerCase());
 const bytes=fs.readFileSync(file);
 if(Object.hasOwn(mediaPins,relative)){assert.equal(sha(bytes),mediaPins[relative]);return bytes}
 const text=encoder.decode(bytes);
 assert.ok(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2014]/.test(text));
 // Three previously reviewed base-36 Unicode range tables also occur in the archived renditions.
 const tables=new Set(['e34f90a45155fae3fd602ac150ba211834c22725af3ab0db086d2455a4cee9d8','d6eb8ca428ba2a5a39a2b2279c962eea05bf07a5ce5360e5f897c7a4426136de','093c117d4f7fb1650c9d20f6760b639b5724243db057129d9f2f36d7490a5bd8']);
 const checked=/^site\/builds\/[a-f0-9]{24}\.json$/.test(relative||'')?text.replace(/[A-Za-z0-9+/]{220,}/g,token=>tables.has(sha(token))?'unicode-table':token):text;
 assert.ok(!/data:\s*(?:image|video|audio|font)\/|data:[^,\r\n]{0,120};base64,|[a-zA-Z0-9+/]{220,}={0,2}/i.test(checked));
 assert.ok(!/[\w.+-]+@[\w-]+\.[a-z]{2,}|(?:[a-z]:[\\/]|\/)(?:Users|home|bench)[\\/][\w.-]+[\\/]/i.test(text));
 return bytes;
}
function inventory(dir){
 const names=[];
 function walk(parent){
  for(const e of fs.readdirSync(parent,{withFileTypes:true})){
   const f=path.join(parent,e.name);
   assert.ok(!e.isSymbolicLink());
   if(e.isDirectory())walk(f);
   else {assert.ok(e.isFile());names.push(path.relative(dir,f).split(path.sep).join('/'))}
  }
 }
 walk(dir);return names.sort();
}
function run(){
 const [mode,name='export']=process.argv.slice(2);
 assert.ok(['prepare','verify'].includes(mode)&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,48}$/.test(name));
 const staging=path.join(root,'.local'),dest=path.join(staging,name);
 fs.mkdirSync(staging,{recursive:true});
 assert.equal(fs.realpathSync.native(staging).toLowerCase(),staging.toLowerCase());
 const files=JSON.parse(fs.readFileSync(new URL('files.json',import.meta.url),'utf8')).sort();
 assert.ok(files.length>0&&new Set(files).size===files.length);
 for(const f of files)assert.ok(/^[\w./-]+$/.test(f)&&!f.split('/').some(x=>!x||x==='..'||x==='.'||x==='.git'||x==='.local'));
 if(mode==='prepare'){
  const prepared=files.map(f=>[f,safeFile(path.join(root,f),f)]);
  fs.mkdirSync(dest);
  for(const [f,bytes] of prepared){
   const target=path.join(dest,f);
   fs.mkdirSync(path.dirname(target),{recursive:true});
   fs.writeFileSync(target,bytes,{flag:'wx'});
  }
  fs.writeFileSync(path.join(dest,'SHA256SUMS'),prepared.map(([f,b])=>sha(b)+'  '+f+'\n').join(''),{flag:'wx'});
  console.log('Candidate prepared. Exact-key verification pending.');return;
 }
 const key=process.env.OMNIROUTE_API_KEY;
 if(!key||!key.trim()){console.error('Blocked: exact-check variable absent.');process.exitCode=1;return}
 // Self-contained exact match on every path and every byte, in plain, base64 and URL-encoded forms. Never prints the value.
 const needles=[key,Buffer.from(key).toString('base64'),encodeURIComponent(key)].filter(n=>n.length>=8);
 assert.ok(needles.length>0);
 for(const f of inventory(dest)){const bytes=fs.readFileSync(path.join(dest,f));assert.ok(!needles.some(n=>f.includes(n)||bytes.includes(n)))}
 const operator=path.resolve(process.env.STUDY_ROOT,'operator');
 const frozen={'local.js':'604d9c6276969c7d902f90c7a4752f200cbffc5fa18a41363525a302b28a0545','scan-policy.js':'4a9e3985ce1c1bc442d0dcc588ea57643f52fef400ae257adc47df091348aff5'};
 for(const [file,digest] of Object.entries(frozen))assert.equal(sha(fs.readFileSync(path.join(operator,file))),digest);
 const {readSafeTree,secretScanner}=createRequire(import.meta.url)(path.join(operator,'local.js'));
 readSafeTree(dest);
 assert.deepEqual(inventory(dest),[...files,'SHA256SUMS'].sort());
 const manifest=files.map(f=>sha(safeFile(path.join(dest,f),f))+'  '+f+'\n').join('');
 assert.equal(safeFile(path.join(dest,'SHA256SUMS')).toString(),manifest);
 assert.equal(secretScanner().scanTree(dest),0);
 console.log('Pass');
}
try{run()}catch{console.error('Blocked: candidate verification or preparation failed.');process.exitCode=1;}
