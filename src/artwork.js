// Each group uses its own Figma coordinate system. Offsets include the
// transparent margins of exported blur effects. All dimensions scale in em.
const layers = {
  sky: [
    ["e5522777c375704f.svg", -398.12, -1434.03, 4370.24, 2939.07, 0, "plus-lighter"],
    ["398a7fd5d8a16d03.svg", -187.02, -2439.02, 4121.05, 4121.05, 0, "screen"],
    ["a4b2677a0e2092ee.svg", 206.06, 20.04, 3054.88, 2685.93, 0, "darken"],
    ["e30755c53d394571.svg", -104.93, -829.96, 3054.86, 2739.92, 0, "plus-lighter"],
    ["680daf57efacc21b.svg", -936.81, -1184.55, 2249.98, 2744.98, 53.58],
    ["78117e371e228454.svg", 970.83, -134.15, 1495.34, 1236.3, 0, "plus-lighter"],
  ],
  glow: [
    ["e5522777c375704f.svg", -398.12, -1294.03, 4370.24, 2939.07, 0, "plus-lighter"],
    ["398a7fd5d8a16d03.svg", -187.02, -2299.02, 4121.05, 4121.05, 0, "screen"],
    ["a4b2677a0e2092ee.svg", 206.06, 160.04, 3054.88, 2685.93, 0, "darken"],
    ["e30755c53d394571.svg", -104.93, -689.96, 3054.86, 2739.92, 0, "plus-lighter"],
    ["680daf57efacc21b.svg", -936.81, -1044.55, 2249.98, 2744.98, 53.58],
    ["78117e371e228454.svg", 970.83, 5.85, 1495.34, 1236.3, 0, "plus-lighter"],
  ],
  skin: [
    ["7c81f51f68c3f8d6.svg", 837.72, -390, 2398.26, 3377.58, -123.73, "hard-light"],
    ["fd6ba55398b4f3f9.svg", 1099.74, -244.74, 1601.73, 1156.58, 25.87, "plus-lighter"],
    ["90b90c80b93465ba.svg", 472.53, 384.3, 3138.76, 2134.31, -18.98],
    ["da2d09c422b62330.svg", 887.08, 809.12, 234.22, 286.79, 15.46],
    ["312023bfe6313c99.svg", 826.08, 639.12, 296.23, 348.79, 15.46],
    ["a69a4278581713e8.svg", 954, 779.56, 116.43, 140.69, 15.46],
    ["a69a4278581713e8.svg", 954, 779.56, 116.43, 140.69, 15.46],
    ["7d5b02441853b47f.svg", 851.61, 603.82, 144.26, 122.13, -141.79],
    ["7d5b02441853b47f.svg", 851.61, 603.82, 144.26, 122.13, -141.79],
    ["f03ac7eded19cdc6.svg", 649.27, 768.13, 144.26, 122.13, 100.76],
    ["f03ac7eded19cdc6.svg", 649.27, 768.13, 144.26, 122.13, 100.76],
    ["a91cbe6fa7996f72.svg", 705.45, 632.37, 144.26, 122.13, 146.6],
    ["a91cbe6fa7996f72.svg", 705.45, 632.37, 144.26, 122.13, 146.6],
  ],
  gold: [
    ["322a0ddc0c0c49ef.svg", 698, 633.5, 344.5, 345.58],
    { mask: ['64351f6faa5da526.svg', 698, 633.5, 344.5, 345.58], items: [
      ["77bfbcd920b50dcb.svg", -180.77, 3.15, 1051.18, 842.32, -30.09, "plus-lighter"],
    ] },
    ["54630c653a0416ac.svg", 688, 625, 341.19, 348.5],
    { mask: ['4bad8df6a7ab1f86.svg', 688, 625, 341.19, 348.5], items: [
      ["8e27bbdac65585fa.svg", -230.77, -55.35, 1051.18, 842.32, -30.09, "plus-lighter"],
      ["73dc330f2f790980.svg", -502.8, -450.35, 1011.23, 802.33, -30.09, "plus-lighter"],
    ] },
    ["caf42a02a5d94260.svg", 709.41, 644.91, 299.49, 308.4],
    ["29f7017a2a299a88.svg", 610.71, 558.45, 319.21, 237.54, -36.94, "plus-lighter"],
    { mask: ['bfab70fd9c97c5e8.svg', 621.8, 539.1, 420.7, 439.98], items: [
      ["ca78e18f9235630a.svg", 335.9, 182.93, 171.08, 422.63, 15.31, "multiply"],
      ["aab7cabfea10885f.svg", 286.73, -114.91, 171.08, 422.63, -63.2, "multiply"],
      ["775509d27d326406.svg", -70.46, -110.74, 171.08, 806.39, -17.89, "multiply"],
      ["c1cc2947490c1329.svg", 391.92, 259.53, 71.93, 154.12, 16.2],
    ] },
  ],
  lettering: [
    { mask: ['b89eb72aa02c9cf4.svg', 740.64, 766.58, 247.33, 57.81], items: [
      ["ebfd71c2b96ab3c6.svg", -368.4, -415.66, 864.07, 743.86, -23.3, "plus-lighter"],
      ["c382999c9d519083.svg", -205.27, -192.61, 520.64, 280.45, -23.3, "plus-lighter"],
      ["183c5cb650c2983f.svg", -113.1, -154.58, 336.63, 238.75, -23.3, "plus-lighter"],
    ] },
    { mask: ['39365de6824fb75e.svg', 734.79, 805.6, 201.59, 64.7], items: [
      ["148a2cab1d9d73f7.svg", -169.73, -191.54, 342.38, 246.44, 0, "plus-lighter"],
      ["148a2cab1d9d73f7.svg", -169.73, -191.54, 342.38, 246.44, 0, "plus-lighter"],
      ["148a2cab1d9d73f7.svg", -169.73, -191.54, 342.38, 246.44, 0, "plus-lighter"],
    ] },
    ["92fce68be426bd14.svg", 770.77, 714.19, 47.71, 47.71, 4.97],
    ["7a82b27d95336f14.svg", 803.21, 697.14, 26.97, 26.97, 15.47],
    ["7b9d7c0da0a2b3d6.svg", 773.2, 700.46, 12.05, 12.05, -3.65],
    { mask: ['f34653eb0e54da59.svg', 768.79, 694.03, 64.5, 69.85], items: [
      ["8822b583688e55dd.svg", -130.91, -167.34, 279.76, 324.81, 29.83, "plus-lighter"],
      ["91a2691bc971dcfa.svg", -76.07, -100.65, 189.92, 245.44, 29.83, "plus-lighter"],
    ] },
    ["0aaeb2b7c62f578c.svg", 568.01, 649.01, 698.98, 587.99, 0, "plus-lighter"],
    ["587db9be14a8b762.svg", 454.99, 594.01, 559.01, 447.98, 0, "plus-lighter"],
  ],
  button: [
    { mask: ['c12476c0ef8c9953.svg', 8, 9, 326, 95], items: [
      ["076c5c9ebe905b2d.svg", -118.01, -60, 549.02, 325, 0, "plus-lighter"],
      ["3f8fcc357bb5a7ca.svg", -16.01, 6, 357.01, 204.99, 0, "plus-lighter"],
    ] },
    { mask: ['26c96591ab9e23d9.svg', 73.91, 43.02, 194.53, 31.5], items: [
      ["53b9a1eb1ca776be.svg", -11.91, -7.02, 217, 87, 0, "plus-lighter"],
    ] },
    ["53d14a9f921fcd8c.svg", -182.01, -138, 506.02, 329, 0, "plus-lighter"],
    ["53d14a9f921fcd8c.svg", 52.99, -83, 506.02, 329, 0, "plus-lighter"],
  ],
  arrows: [
    ["72ef571889ad74b4.svg", 878.13, -15.61, 126.07, 84, 29.85, "plus-lighter"],
    ["7ac5a7ca5cc11cdc.svg", 901.36, -45.22, 107.55, 84, 29.85, "plus-lighter"],
  ],
  feet: [
    ["6b82b01a759a79ea.svg", 230.79, 807.92, 124.91, 58.55],
    ["d943f97133b98500.svg", 262.79, 805.58, 142.88, 63.24],
    ["2d954fcac99abf8a.svg", 114.47, 828.22, 170.97, 24.2],
  ],
  shadow: [
    ["036fb69e8db86b04.svg", 472.78, 512.79, 251.44, 95.42],
    ["0a4f5fef422a04d5.svg", 387.79, 533.79, 214.43, 95.42],
    ["7a50481ea0d85cef.svg", 224.6, 504.18, 234.04, 95.42, 175.21],
    ["d6b351143a2c2f75.svg", 577.79, 503.79, 155.43, 91.42],
    ["0c4ff7cdc2bd353e.svg", 455.19, 522.97, 155.43, 91.42, -8.02],
    ["b349b6b4eba09c4c.svg", 411.54, 579.54, 100.93, 24.92],
    ["f07a687f5fc5e646.svg", 428.54, 576.54, 100.93, 24.92],
    ["4e00307909d5bdfb.svg", 387, 575, 102.01, 26],
    ["fc623823c71bed12.svg", 487.73, 550.61, 123.14, 26.92, -5.45],
    ["f2d282a51fc39ffe.svg", 497.77, 552.63, 98.56, 21, -5.45],
  ],
}

const assetUrl = file => import.meta.env.BASE_URL + 'assets/figma/' + file

function place(parent, items) {
  for (const layer of items) {
    const [file, x, y, width, height, angle, blend] = layer.mask || layer
    const node = document.createElement('i')
    const url = 'url("' + assetUrl(file) + '") center / 100% 100% no-repeat'
    Object.assign(node.style, {
      position: 'absolute', left: x + 'em', top: y + 'em',
      width: width + 'em', height: height + 'em',
    })
    if (angle) node.style.rotate = angle + 'deg'
    if (blend) node.style.mixBlendMode = blend
    if (layer.mask) {
      node.style.mask = url
      node.style.mixBlendMode = layer.items[0][6] || 'normal'
      place(node, layer.items)
    } else {
      node.style.background = url
    }
    parent.append(node)
  }
}

for (const holder of document.querySelectorAll('[data-art]')) {
  place(holder, layers[holder.dataset.art])
}

