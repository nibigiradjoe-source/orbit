/* Orbit sky: real star positions (HIPPARCOS, via d3-celestial, © 2015 Olaf Frohn, BSD-3-Clause; see js/vendor/d3-celestial.LICENSE.txt). */
(() => {
'use strict';
const CONS=[{"id":"found","name":{"en":"Orion","fr":"Orion"},"tip":{"en":"The hunter. The easiest constellation to find, and where you begin.","fr":"Le chasseur. La constellation la plus facile à trouver, et là où vous commencez."},"stars":[["Betelgeuse",88.79,7.41,0.45],["Bellatrix",81.28,6.35,1.64],["Meissa",83.78,9.93,3.39],["Alnitak",85.19,-1.94,1.74],["Alnilam",84.05,-1.2,1.69],["Mintaka",83.0,-0.3,2.25],["Saiph",86.94,-9.67,2.07],["Rigel",78.63,-8.2,0.18]],"lines":[[0,2],[2,1],[0,1],[0,3],[1,5],[3,4],[4,5],[3,6],[5,7],[6,7]]},{"id":"ret","name":{"en":"Canis Major","fr":"Le Grand Chien"},"tip":{"en":"The great dog. It goes out and fetches, which is what retrieval does.","fr":"Le grand chien. Il va chercher et rapporte, comme la recherche de documents."},"stars":[["Sirius",101.29,-16.72,-1.44],["Mirzam",95.67,-17.96,1.98],["Muliphein",105.94,-15.63,4.11],["Iota",104.03,-17.05,4.36],["Theta",103.55,-12.04,4.08],["Wezen",107.1,-26.39,1.83],["Adhara",104.66,-28.97,1.5],["Aludra",111.02,-29.3,2.45],["Furud",95.08,-30.06,3.02]],"lines":[[0,1],[0,3],[3,2],[2,4],[4,3],[0,5],[5,7],[5,6],[6,8]]},{"id":"use","name":{"en":"Argo","fr":"Argo, le navire"},"tip":{"en":"The ship. Using a model well is steering it: today its stars are split between Carina and Vela.","fr":"Le navire. Bien utiliser un modèle, c’est le piloter : ses étoiles sont aujourd’hui réparties entre la Carène et les Voiles."},"stars":[["Canopus",95.99,-52.7,-0.62],["Avior",125.63,-59.51,1.86],["Alsephina",131.18,-54.71,1.93],["Aspidiske",139.27,-59.28,2.21],["Miaplacidus",138.3,-69.72,1.67],["Theta Carinae",160.74,-64.39,2.74],["Markeb",140.53,-55.01,2.47],["Regor",122.38,-47.34,1.75],["Suhail",137.0,-43.43,2.23],["Mu Velorum",161.69,-49.42,2.69],["Phi Velorum",149.22,-54.57,3.52]],"lines":[[0,1],[1,2],[1,3],[3,6],[2,6],[2,7],[7,8],[8,9],[9,10],[10,6],[3,5],[5,4],[4,0]]},{"id":"serve","name":{"en":"The Big Dipper","fr":"La Grande Casserole"},"tip":{"en":"A ladle: serving a model means pouring out answers fast and cheaply.","fr":"Une louche : servir un modèle, c’est verser des réponses vite et à bas coût."},"stars":[["Dubhe",165.93,61.75,1.81],["Merak",165.46,56.38,2.34],["Phecda",178.46,53.69,2.41],["Megrez",183.86,57.03,3.32],["Alioth",193.51,55.96,1.76],["Mizar",200.98,54.93,2.23],["Alkaid",206.89,49.31,1.85]],"lines":[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]]},{"id":"safe","name":{"en":"The Southern Cross","fr":"La Croix du Sud"},"tip":{"en":"Sailors in the south steer by it. Safety is what you steer by.","fr":"Les marins du sud se guident avec elle. La sûreté, c’est ce qui vous guide."},"stars":[["Acrux",186.65,-63.1,0.77],["Mimosa",191.93,-59.69,1.25],["Gacrux",187.79,-57.11,1.59],["Imai",183.79,-58.75,2.79],["Ginan",185.34,-60.4,3.59]],"lines":[[0,2],[1,3]]},{"id":"train","name":{"en":"Centaurus","fr":"Le Centaure"},"tip":{"en":"The centaur Chiron trained the heroes. This is where models are trained.","fr":"Le centaure Chiron entraînait les héros. C’est ici que les modèles s’entraînent."},"stars":[["Rigil Kentaurus",219.9,-60.83,-0.01],["Hadar",210.96,-60.37,0.61],["Epsilon",204.97,-53.47,2.29],["Alnair",208.88,-47.29,2.55],["Eta",218.88,-42.16,2.33],["Menkent",211.67,-36.37,2.06],["Iota",200.15,-36.71,2.75],["Muhlifain",190.38,-48.96,2.2],["Delta",182.09,-50.72,2.58]],"lines":[[0,1],[1,2],[2,3],[3,4],[3,5],[5,6],[2,7],[7,8]]},{"id":"eval","name":{"en":"Libra","fr":"La Balance"},"tip":{"en":"The scales. Evaluation is weighing answers.","fr":"La balance. Évaluer, c’est peser les réponses."},"stars":[["Zubenelgenubi",222.72,-16.04,2.75],["Zubeneschamali",229.25,-9.38,2.61],["Zubenelhakrabi",233.88,-14.79,3.91],["Brachium",226.02,-25.28,3.25]],"lines":[[0,1],[1,2],[2,0],[0,3]]},{"id":"llm","name":{"en":"Scorpius","fr":"Le Scorpion"},"tip":{"en":"One long chain of stars, each following the last, the way a model writes token after token.","fr":"Une longue chaîne d’étoiles, chacune suivant la précédente, comme un modèle écrit token après token."},"stars":[["Antares",247.35,-26.43,1.06],["Acrab",241.36,-19.81,2.56],["Dschubba",240.08,-22.62,2.29],["Fang",239.71,-26.11,2.89],["Alniyat",245.3,-25.59,2.9],["Paikauhale",248.97,-28.22,2.82],["Larawag",252.54,-34.29,2.29],["Eta",258.04,-43.24,3.32],["Sargas",264.33,-43.0,1.86],["Mula",265.62,-39.03,2.39],["Shaula",263.4,-37.1,1.62]],"lines":[[1,2],[2,3],[2,4],[4,0],[0,5],[5,6],[6,7],[7,8],[8,9],[9,10]]}];
const BG=[213.9,19.2,-0.1,1.2,279.2,38.8,0.0,-0.0,79.2,46.0,0.1,0.8,114.8,5.2,0.4,0.4,24.4,-57.2,0.5,-0.2,297.7,8.9,0.8,0.2,69.0,16.5,0.9,1.5,201.3,-11.2,1.0,-0.2,116.3,28.0,1.2,1.0,310.4,45.3,1.2,0.1,344.4,-29.6,1.2,0.1,152.1,12.0,1.4,-0.1,219.9,-60.8,1.4,0.9,81.6,28.6,1.6,-0.1,113.6,31.9,1.6,0.0,332.1,-47.0,1.7,-0.1,51.1,49.9,1.8,0.5,276.0,-34.4,1.8,-0.0,89.9,44.9,1.9,0.1,99.4,16.4,1.9,0.0,252.2,-69.0,1.9,1.4,306.4,-56.7,1.9,-0.1,10.9,-18.0,2.0,1.0,31.8,23.5,2.0,1.2,38.0,89.3,2.0,0.6,141.9,-8.7,2.0,1.4,155.0,19.8,2.0,1.1,283.8,-26.3,2.0,-0.1,2.1,29.1,2.1,-0.0,14.2,60.7,2.1,-0.0,17.4,35.6,2.1,1.6,31.0,42.3,2.1,1.4,47.0,41.0,2.1,-0.0,177.3,14.6,2.1,0.1,222.7,74.2,2.1,1.5,263.7,12.6,2.1,0.2,340.7,-46.9,2.1,1.6,10.1,56.5,2.2,1.2,120.9,-40.0,2.2,-0.3,233.7,26.7,2.2,0.0,269.2,51.5,2.2,1.5,305.6,40.3,2.2,0.7,2.3,59.1,2.3,0.4,220.5,-47.4,2.3,-0.2,6.6,-42.3,2.4,1.1,221.2,27.1,2.4,1.0,257.6,-15.7,2.4,0.1,326.0,9.9,2.4,1.5,345.9,28.1,2.4,1.7,45.6,4.1,2.5,1.6,249.3,-10.6,2.5,0.0,311.6,34.0,2.5,1.0,319.6,62.6,2.5,0.3,346.2,15.2,2.5,-0.0,28.7,20.8,2.6,0.2,83.2,-17.8,2.6,0.2,84.9,-34.1,2.6,-0.1,89.9,37.2,2.6,-0.1,168.5,20.5,2.6,0.1,184.0,-17.5,2.6,-0.1,188.6,-23.4,2.6,0.9,236.1,6.4,2.6,1.2,285.7,-29.9,2.6,0.1,21.5,60.2,2.7,0.2,74.2,33.2,2.7,1.5,109.3,-37.1,2.7,1.6,189.3,-69.1,2.7,-0.2,190.4,-1.4,2.7,0.4,208.7,18.4,2.7,0.6,224.6,-43.1,2.7,-0.2,243.6,-3.7,2.7,1.6,246.0,61.5,2.7,0.9,262.7,-37.3,2.7,-0.2,275.2,-29.8,2.7,1.4,296.6,10.6,2.7,1.5,3.3,15.2,2.8,-0.2,6.4,-77.3,2.8,0.6,58.5,31.9,2.8,0.3,77.0,-5.1,2.8,0.2,82.1,-20.8,2.8,0.8,83.9,-5.9,2.8,-0.2,121.9,-24.3,2.8,0.5,233.8,-41.2,2.8,-0.2,238.8,-63.4,2.8,0.3,247.6,21.5,2.8,0.9,250.3,31.6,2.8,0.7,258.7,14.4,2.8,1.2,261.3,-55.5,2.8,1.5,262.6,52.3,2.8,1.0,263.0,-49.9,2.8,-0.1,265.9,4.6,2.8,1.2,277.0,-25.4,2.8,1.0,29.7,-61.6,2.9,0.3,44.6,-40.3,2.9,0.1,46.2,53.5,2.9,0.7,56.9,24.1,2.9,-0.1,59.5,40.0,2.9,-0.2,95.7,22.5,2.9,1.6,102.5,-50.6,2.9,1.2,111.8,8.3,2.9,-0.1,146.8,-65.1,2.9,0.3,187.5,-16.5,2.9,-0.0,194.0,38.3,2.9,-0.1,195.5,11.0,2.9,0.9,229.7,-68.7,2.9,0.0,287.4,-21.0,2.9,0.4,296.2,45.1,2.9,-0.0,322.9,-5.6,2.9,0.8,326.8,-16.1,2.9,0.2,334.6,-60.3,2.9,1.4,340.8,30.2,2.9,0.9,32.4,35.0,3,0.1,55.7,47.8,3.0,-0.1,59.5,-13.5,3.0,1.6,75.5,43.8,3.0,0.5,84.4,21.1,3.0,-0.1,105.8,-23.8,3.0,-0.1,146.5,23.8,3.0,0.8,167.4,44.5,3,1.1,182.5,-22.6,3.0,1.3,191.6,-68.1,3.0,-0.2,199.7,-23.2,3.0,0.9,218.0,38.3,3.0,0.2,230.2,71.8,3,0.1,253.0,-38.0,3,-0.2,266.9,-40.1,3.0,0.5,271.5,-30.4,3.0,1.0,286.4,13.9,3.0,0.0,292.7,28.0,3.0,1.1,305.3,-14.8,3.0,0.8,328.5,-37.4,3,-0.1,331.4,-0.3,3.0,1.0,87.7,-35.8,3.1,1.1,101.0,25.1,3.1,1.4,133.8,5.9,3.1,1.0,134.8,48.0,3.1,0.2,140.3,34.4,3.1,1.6,155.6,41.5,3.1,1.6,162.4,-16.2,3.1,1.2,173.9,-63.0,3.1,-0.0,224.8,-42.1,3.1,-0.2,254.7,-56.0,3.1,1.6,258.8,24.8,3.1,0.1,274.4,-36.8,3.1,1.6,288.1,67.7,3.1,1.0,309.4,-47.3,3.1,1.0,72.5,7.0,3.2,0.5,76.4,-22.4,3.2,1.5,76.6,41.2,3.2,-0.1,99.4,-43.2,3.2,-0.1,102.0,-61.9,3.2,0.2,112.3,-43.3,3.2,1.5,142.8,-57.0,3.2,1.5,143.2,51.7,3.2,0.5,211.6,-26.7,3.2,1.1,220.6,-65.0,3.2,0.3,230.3,-40.6,3.2,-0.2,244.6,-4.7,3.2,1.0,254.4,9.4,3.2,1.2,257.2,65.7,3.2,-0.1,258.8,36.8,3.2,1.4,267.5,-37.0,3.2,1.2,275.3,-2.9,3.2,0.9,281.4,-27.0,3.2,-0.1,284.7,32.7,3.2,-0.0,302.8,-0.8,3.2,-0.1,318.2,30.2,3.2,1.0,322.2,70.6,3.2,-0.2,354.8,77.6,3.2,1.0,9.8,30.9,3.3,1.3,16.5,-46.7,3.3,0.9,46.3,38.8,3.3,1.5,56.8,-74.2,3.3,1.6,63.6,-62.5,3.3,0.9,68.5,-55.0,3.3,-0.1,78.2,-16.2,3.3,-0.1,93.7,22.5,3.3,1.6,117.3,-24.9,3.3,1.2,153.4,-70.0,3.3,-0.1,158.0,-61.7,3.3,-0.1,168.6,15.4,3.3,-0.0,231.2,59.0,3.3,1.2,260.5,-25.0,3.3,-0.2,261.3,-56.4,3.3,-0.1,269.8,-9.8,3.3,1.0,286.7,-27.7,3.3,1.2,343.7,-15.8,3.3,0.1,22.1,-43.3,3.4,1.5,28.3,29.6,3.4,0.5,28.6,63.7,3.4,-0.1,60.2,12.5,3.4,-0.1,67.2,15.9,3.4,0.2,81.1,-2.4,3.4,-0.2,101.3,12.9,3.4,0.4,127.6,60.7,3.4,0.9,131.7,6.4,3.4,0.7,137.7,-59.0,3.4,-0.2,154.2,23.4,3.4,0.3,154.3,-61.3,3.4,1.5,193.9,3.4,3.4,1.6,203.7,-0.6,3.4,0.1,207.4,-41.7,3.4,-0.2,228.1,-52.1,3.4,0.9,230.7,-44.7,3.4,-0.2,240.0,-38.4,3.4,-0.2,266.6,27.7,3.4,0.8,286.6,-4.9,3.4,-0.1,291.4,3.1,3.4,0.3,311.2,-66.2,3.4,0.2,311.3,61.8,3.4,0.9,332.7,58.2,3.4,1.6,340.4,10.8,3.4,-0.1,12.3,57.8,3.5,0.6,17.1,-10.2,3.5,1.2,26.0,-15.9,3.5,0.7,40.8,3.2,3.5,0.1,55.8,-9.8,3.5,0.9,64.5,-33.8,3.5,-0.1,67.2,19.2,3.5,1.0,86.7,-14.8,3.5,0.1,102.5,-32.5,3.5,-0.1,105.4,-27.9,3.5,1.7,110.0,22.0,3.5,0.4,119.2,-53.0,3.5,-0.2,124.1,9.2,3.5,1.5,145.3,9.9,3.5,0.5,151.8,16.8,3.5,-0.0,154.3,42.9,3.5,0.0,169.6,33.1,3.5,1.4,173.3,-31.9,3.5,0.9,207.4,-42.5,3.5,-0.2,214.9,-46.1,3.5,-0.2,225.5,40.4,3.5,1.0,228.9,33.3,3.5,1.0,237.4,-3.4,3.5,-0.0,250.7,38.9,3.5,0.9,264.4,-15.4,3.5,0.3,275.3,72.7,3.5,0.5,276.7,-46.0,3.5,-0.2,282.5,33.4,3.5,0.0,284.4,-21.1,3.5,1.2,299.7,19.5,3.5,1.6,302.2,-66.2,3.5,0.8,332.5,6.2,3.5,0.1,342.1,-51.3,3.5,0.1,342.4,66.2,3.5,1.1,342.5,24.6,3.5,0.9,4.9,-8.8,3.6,1.2,21.0,-8.2,3.6,1.1,22.9,15.3,3.6,1.0,24.5,48.6,3.6,1.3,34.1,-51.5,3.6,-0.1,42.5,27.3,3.6,-0.1,51.2,9.0,3.6,0.9,57.3,24.1,3.6,-0.1,64.9,15.6,3.6,1.0,79.4,-6.8,3.6,-0.1,86.1,-22.4,3.6,0.5,103.2,34.0,3.6,0.1,109.5,16.5,3.6,0.1,116.1,24.4,3.6,0.9,116.3,-38.0,3.6,1.7,130.1,-52.9,3.6,-0.2,135.9,47.2,3.6,0.0,142.7,-40.5,3.6,0.4,142.9,63.1,3.6,0.4,152.6,-12.4,3.6,1.0,169.8,-14.8,3.6,1.1,176.4,-66.7,3.6,0.2,177.7,1.8,3.6,0.5,195.6,-71.5,3.6,1.2,218.0,30.4,3.6,1.3,230.5,-36.3,3.6,1.5,234.3,-28.1,3.6,1.4,236.5,15.4,3.6,0.1,253.1,-38.0,3.6,-0.2,253.6,-42.4,3.6,1.4,262.8,-60.7,3.6,-0.1,266.4,-64.7,3.6,1.2,271.7,-50.1,3.6,-0.1,304.5,-12.5,3.6,0.9,309.4,14.6,3.6,0.4,337.2,-0.0,3.6,0.4,345.5,42.3,3.6,-0.1,9.2,53.9,3.7,-0.2,27.9,-10.3,3.7,1.1,29.0,-51.6,3.7,0.8,49.9,-21.8,3.7,1.6,51.8,9.7,3.7,-0.1,53.2,-9.5,3.7,0.9,56.2,24.1,3.7,-0.1,72.8,5.6,3.7,-0.2,73.6,2.4,3.7,-0.2,75.6,41.1,3.7,1.2,89.1,-14.2,3.7,0.3,89.9,54.3,3.7,1.0,118.1,-40.6,3.7,1.0,130.9,-33.2,3.7,-0.2,146.3,-62.5,3.7,1.0,176.5,47.8,3.7,1.2,211.1,64.4,3.7,-0.0,221.6,1.9,3.7,-0.0,232.0,29.1,3.7,0.3,234.7,-29.8,3.7,-0.2,237.7,4.5,3.7,0.1,245.5,19.2,3.7,0.3,268.4,56.9,3.7,1.2,269.4,29.2,3.7,0.9,271.8,9.6,3.7,0.2,296.8,18.5,3.7,1.3,298.8,6.4,3.7,0.9,313.7,-58.5,3.7,1.2,316.2,43.9,3.7,1.6,318.7,38.0,3.7,0.4,325.0,-16.7,3.7,0.3,325.4,-77.4,3.7,1.0,343.2,-7.6,3.7,1.6,347.4,-21.2,3.7,1.2,349.3,3.3,3.7,0.9,30.5,2.8,3.8,0.0,42.7,55.9,3.8,1.7,47.4,44.9,3.8,1.0,48.0,-29.0,3.8,0.5,56.0,-64.8,3.8,1.1,56.1,32.3,3.8,0.0,56.3,42.6,3.8,0.4,65.7,17.5,3.8,1.0,67.1,16.0,3.8,1.0,68.9,-30.6,3.8,1.0,83.4,-62.5,3.8,0.6,84.7,-2.6,3.8,-0.2,87.8,-20.9,3.8,1.0,97.2,-7.0,3.8,-0.1,107.2,-70.5,3.8,1.0,111.4,27.8,3.8,1.0,114.7,-26.8,3.8,-0.2,126.4,-66.1,3.8,1.1,130.2,-46.6,3.8,0.7,133.8,-60.6,3.8,-0.1,136.0,-47.1,3.8,1.2,139.7,36.8,3.8,0.1,147.7,59.0,3.8,0.3,156.5,-16.8,3.8,1.5,157.0,-58.7,3.8,0.3,158.2,9.3,3.8,-0.1,159.3,-48.2,3.8,0.3,163.3,34.2,3.8,1.0,163.4,-58.9,3.8,0.9,169.5,31.5,3.8,0.6,172.9,69.3,3.8,1.6,188.1,-72.1,3.8,-0.2,209.6,-42.1,3.8,-0.2,220.3,13.7,3.8,0.0,222.0,-79.0,3.8,1.4,233.7,10.5,3.8,0.3,235.7,26.3,3.8,0.0,247.7,2.0,3.8,0.0,252.4,-59.0,3.8,1.6,264.9,46.0,3.8,-0.2,267.0,2.7,3.8,0.0,271.9,28.8,3.8,-0.0,273.4,-21.1,3.8,0.2,286.2,-21.7,3.8,1.0,289.3,53.4,3.8,0.9,292.4,51.7,3.8,0.1,297.0,70.3,3.8,0.9,303.4,46.7,3.8,1.3,309.9,15.9,3.8,-0.1,311.9,-9.5,3.8,0.0,321.7,-22.4,3.8,1.0,331.8,25.3,3.8,0.4,337.8,50.3,3.8,0.0,354.4,46.5,3.8,1.0,2.4,-45.7,3.9,1.0,6.6,-43.7,3.9,0.2,14.2,38.5,3.9,0.1,17.1,-55.2,3.9,-0.1,22.8,-49.1,3.9,1.0,28.4,19.3,3.9,-0.0,43.6,52.8,3.9,0.8,44.1,-8.9,3.9,1.1,56.5,24.4,3.9,-0.1,60.8,6.0,3.9,0.0,63.5,-42.3,3.9,1.1,69.1,-3.4,3.9,-0.2,69.5,-14.3,3.9,1.1,82.8,-35.5,3.9,1.1,86.8,-51.1,3.9,0.2,95.5,-33.4,3.9,0.9,103.5,-24.2,3.9,1.7,115.3,-9.6,3.9,1.0,115.5,-72.6,3.9,1.0,116.0,-29.0,3.9,0.2,126.4,-3.9,3.9,-0.0,131.2,18.2,3.9,1.1,131.5,-46.0,3.9,0.0,138.6,2.3,3.9,-0.1,145.0,-1.1,3.9,1.3,148.2,26.0,3.9,1.2,153.7,-42.1,3.9,0.1,167.1,-59.0,3.9,1.2,170.3,-54.5,3.9,-0.2,185.0,-0.7,3.9,0.0,187.0,-50.2,3.9,-0.2,188.4,69.8,3.9,-0.1,189.4,-48.5,3.9,0.0,202.8,-39.4,3.9,1.2,209.7,-44.8,3.9,-0.2,220.8,-5.7,3.9,0.4,226.3,-47.1,3.9,-0.1,228.0,-48.7,3.9,-0.0,239.1,15.7,3.9,0.5,239.2,-29.2,3.9,-0.2,241.7,-20.7,3.9,-0.0,243.9,-63.7,3.9,1.1,244.9,46.3,3.9,-0.2,248.4,-78.9,3.9,0.9,255.1,30.9,3.9,-0.0,269.1,37.3,3.9,1.4,270.2,2.9,3.9,0.0,275.9,21.8,3.9,1.2,278.8,-8.2,3.9,1.3,290.4,-17.8,3.9,0.2,298.1,1.0,3.9,0.6,299.1,35.1,3.9,1.0,314.3,41.2,3.9,0.0,319.0,5.2,3.9,0.5,335.4,-1.4,3.9,-0.1,347.6,-45.2,3.9,1.0,25.9,50.7,4.0,-0.1,30.0,-21.1,4.0,1.6,30.9,72.4,4.0,-0.0,34.3,33.8,4.0,0.0,47.3,49.6,4.0,0.6,59.7,35.8,4.0,0.0,62.2,47.7,4.0,-0.0,63.0,-6.8,4.0,0.3,66.0,-34.0,4.0,1.5,71.4,-3.3,4.0,-0.1,75.9,60.4,4.0,0.9,87.9,39.1,4.0,1.1,89.8,-42.8,4.0,1.1,93.7,-6.3,4.0,1.3,99.2,-19.3,4.0,1.0,106.0,20.6,4.0,0.9,108.7,-26.8,4.0,-0.1,109.2,-68.0,4.0,0.8,124.6,-76.9,4.0,0.4,130.0,-35.3,4.0,0.9,131.1,-42.6,4.0,0.9,131.7,28.8,4.0,1.0,132.6,-27.7,4.0,1.3,135.2,41.8,4.0,0.5,135.6,-66.4,4,0.1,137.8,-62.3,4.0,-0.2,156.1,-74.0,4.0,0.4,170.3,6.0,4.0,-0.1,171.0,10.5,4,0.4,176.5,6.5,4.0,1.5,182.1,-24.7,4.0,0.3,182.9,-52.4,4.0,-0.2,193.6,-57.2,4.0,-0.2,201.3,55.0,4.0,0.2,207.4,15.8,4.0,1.5,215.1,-37.9,4.0,-0.0,216.3,51.9,4.0,0.5,219.5,-49.4,4.0,-0.2,220.5,-37.8,4.0,-0.2,237.7,-33.6,4.0,-0.0,240.5,58.6,4.0,0.5,243.0,-19.5,4,0.1,245.0,-50.2,4.0,1.1,271.4,2.5,4.0,0.9,280.8,-71.4,4.0,1.1,284.9,15.1,4.0,1.1,285.4,-5.7,4.0,1.1,290.7,-44.5,4.0,-0.1,291.0,-40.6,4.0,-0.1,300.1,-72.9,4.0,-0.0,303.9,47.7,4.0,1.5,307.3,30.4,4.0,0.4,308.3,11.3,4.0,-0.1,323.5,45.6,4.0,0.9,337.3,-43.5,4.0,1.0,338.8,-0.1,4.0,-0.1,341.6,23.6,4.0,1.1,342.4,-13.6,4.0,1.6,349.4,-58.2,4.0,0.4,350.7,-20.1,4.0,1.1,359.8,6.9,4.0,0.4,11.8,24.3,4.1,1.1,24.2,41.4,4.1,0.5,35.4,-68.7,4.1,0.0,39.9,0.3,4.1,-0.2,39.9,-68.3,4.1,-0.1,40.2,-39.9,4.1,1.0,41.0,49.2,4.1,0.5,45.6,-23.6,4.1,0.2,52.7,12.9,4.1,1.1,56.6,23.9,4.1,-0.1,63.7,48.4,4.1,0.9,74.1,13.5,4.1,1.2,81.0,-7.8,4.1,0.9,84.2,9.3,4.1,1.0,90.6,9.6,4.1,0.2,97.2,20.2,4.1,-0.1,114.0,26.9,4.1,1.5,117.3,-46.4,4.1,-0.2,129.4,-43.0,4.1,0.1,129.4,5.7,4.1,0.0,143.6,-59.2,4.1,-0.0,147.9,-14.8,4.1,0.9,158.9,-78.6,4.1,1.6,164.9,-18.3,4.1,1.1,171.2,-17.7,4.1,0.2,176.6,-61.2,4.1,0.9,181.3,8.7,4.1,1.0,181.7,-64.6,4.1,0.4,184.4,-68.0,4.1,1.6,184.6,-64.0,4.1,-0.2,214.0,-6.0,4.1,0.5,220.9,-35.2,4.1,1.4,227.2,-45.3,4.1,-0.2,229.4,-58.8,4.1,0.1,233.2,31.4,4.1,-0.1,234.2,-66.3,4.1,1.2,237.2,18.1,4.1,1.6,238.5,-16.7,4.1,1.0,239.4,26.9,4.1,1.2,254.9,-53.2,4.1,1.5,277.2,-49.1,4.1,1.0,283.8,43.9,4.1,1.4,287.4,-37.9,4.1,0.0,287.5,-39.3,4.1,1.2,298.8,-41.9,4.1,1.1,311.5,-25.3,4.1,0.4,313.0,-26.9,4.1,1.6,316.5,-17.2,4.1,-0.0,320.5,19.8,4.1,1.1,326.2,25.6,4.1,0.4,334.0,37.7,4.1,1.4,337.3,58.4,4.1,0.8,337.4,-43.7,4.1,1.6,341.5,-81.4,4.1,0.2,345.2,-52.8,4.1,1.0,355.0,5.6,4.1,0.5,5.0,-64.9,4.2,0.6,8.2,62.9,4.2,0.1,17.2,86.3,4.2,1.2,36.7,-47.7,4.2,-0.1,41.0,-13.9,4.2,-0.1,42.6,38.3,4.2,0.3,52.3,59.9,4.2,0.4,56.7,-23.2,4.2,0.4,57.4,-36.2,4.2,0.9,66.3,22.3,4.2,0.1,82.7,5.9,4.2,-0.1,91.0,23.3,4.2,0.8,108.0,-0.5,4.2,-0.0,112.3,31.8,4.2,0.3,115.8,28.9,4.2,1.1,118.3,-48.1,4.2,-0.1,119.2,-22.9,4.2,0.7,157.0,36.7,4.2,0.9,184.6,-79.3,4.2,-0.1,188.4,41.4,4.2,0.6,198.0,27.9,4.2,0.6,206.4,-33.0,4.2,0.4,207.4,-34.5,4.2,1.5,210.4,1.5,4.2,0.1,213.2,-10.3,4.2,1.3,214.1,46.1,4.2,0.1,241.1,-11.4,4.2,0.5,241.6,-36.8,4.2,-0.2,242.2,44.9,4.2,-0.0,246.8,-18.5,4.2,0.2,247.8,-34.7,4.2,-0.2,248.5,42.4,4.2,-0.0,249.1,-35.3,4.2,1.5,250.8,-77.5,4.2,1.1,251.5,82.0,4.2,0.9,260.9,37.1,4.2,-0.0,261.6,-24.2,4.2,0.3,265.4,-12.9,4.2,0.1,275.2,71.3,4.2,-0.1,281.4,20.5,4.2,0.5,281.8,-4.7,4.2,1.1,283.1,-62.2,4.2,-0.1,283.6,36.9,4.2,1.6,286.6,-37.1,4.2,0.5,307.4,63.0,4.2,0.2,311.4,30.7,4.2,1.1,319.4,39.4,4.2,0.1,321.6,-65.4,4.2,0.5,325.9,58.8,4.2,2.2,326.7,49.3,4.2,-0.1,333.8,57.0,4.2,0.3,334.2,-7.8,4.2,1.0,340.2,-27.0,4.2,-0.1,341.7,12.2,4.2,0.5,344.0,-32.5,4.2,1.0,348.6,-6.0,4.2,1.5,349.0,-9.1,4.2,1.1,355.1,44.3,4.2,-0.1];
/* ---------------------------------------------------------------- helpers */
const RAD = Math.PI / 180, LAT = -3.38; // Bujumbura
const NIGHT = { top: '#070D22', mid: '#111B45', low: '#26346F', far: '#1C2757', near: '#0B1330', lakeTop: '#1A2656', lake: '#0A1230', moon: '#EEF1FA', dust: '#A9B4D4', line: '#5B6BA6', lamp: '#FFC15A', lampHot: '#FFF0CF' };
const frac = x => x - Math.floor(x);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const easeOut = x => 1 - Math.pow(1 - x, 4);
const easeIO = x => x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
const starTint = bv => bv > 1.2 ? '#FFD9B0' : bv > .6 ? '#FFF1DC' : bv < 0 ? '#CFDBFF' : '#EEF1FA';
const lampSprite = (() => { let c; return () => { if (c) return c; c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,238,200,1)'); r.addColorStop(.045, 'rgba(255,216,136,1)'); r.addColorStop(.085, 'rgba(255,180,74,.55)'); r.addColorStop(.2, 'rgba(255,160,52,.2)'); r.addColorStop(.48, 'rgba(255,140,40,.055)'); r.addColorStop(1, 'rgba(255,130,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; }; })();
function fit(canvas, z) {
  const w = z ? z[0] : canvas.clientWidth || 360, h = z ? z[1] : canvas.clientHeight || 300, d = z ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
  const g = canvas.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return { g, w, h, d };
}
function altaz(ra, dec, lst) { // degrees in, degrees out; azimuth from north through east
  const H = (lst - ra) * RAD, D = dec * RAD, P = LAT * RAD;
  const alt = Math.asin(Math.sin(P) * Math.sin(D) + Math.cos(P) * Math.cos(D) * Math.cos(H));
  const az = Math.atan2(-Math.cos(D) * Math.sin(H), Math.sin(D) * Math.cos(P) - Math.cos(D) * Math.cos(H) * Math.sin(P));
  return [alt / RAD, (az / RAD + 360) % 360];
}
function centre(c) { let x = 0, y = 0, z = 0; c.stars.forEach(([, r, d]) => { x += Math.cos(d * RAD) * Math.cos(r * RAD); y += Math.cos(d * RAD) * Math.sin(r * RAD); z += Math.sin(d * RAD); }); return [(Math.atan2(y, x) / RAD + 360) % 360, Math.atan2(z, Math.hypot(x, y)) / RAD]; }
function sep(a, b) { return Math.acos(clamp(Math.sin(a[1] * RAD) * Math.sin(b[1] * RAD) + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.cos((a[0] - b[0]) * RAD), -1, 1)) / RAD; }
CONS.forEach(c => { c.c = centre(c); c.r = Math.max(...c.stars.map(s => sep(c.c, [s[1], s[2]]))); });
const consOf = id => CONS.find(c => c.id === id) || CONS[0];

/* ---------------------------------------------------------------- the lake: one lamp per finished lesson, under a real constellation */
function lake(canvas, o = {}) {
  const c = consOf(o.group), lit = o.lit || [], still = !!o.still; // still: reduced motion or data saver
  let W, H, G, base, hz, lamps = [], raf = 0, last = 0, t0 = performance.now(), born = o.fresh ? performance.now() + 500 : 0, alive = true, seen = true;
  const ridge = (x, seed, amp) => amp * (.62 + .28 * Math.sin(x * 1.7 + seed) + .16 * Math.sin(x * 3.9 + seed * 2.1) + .07 * Math.sin(x * 9.3 + seed * 3.7) + .035 * Math.sin(x * 21 + seed));
  function build() {
    const f = fit(canvas, o.size); G = f.g; W = f.w; H = f.h; hz = Math.round(H * (o.horizon || .62));
    const cx = W * (o.cx || (W > 760 ? .64 : .5)), skyTop = o.skyTop || 0;
    base = document.createElement('canvas'); base.width = canvas.width; base.height = canvas.height;
    const g = base.getContext('2d'); g.setTransform(f.d, 0, 0, f.d, 0, 0);
    let s = g.createLinearGradient(0, 0, 0, hz); s.addColorStop(0, NIGHT.top); s.addColorStop(.55, NIGHT.mid); s.addColorStop(1, NIGHT.low); g.fillStyle = s; g.fillRect(0, 0, W, hz + 1);
    // real geometry: the constellation as it sets over the lake, seen from Bujumbura
    const room = hz - skyTop, k = clamp(Math.min(room * .82, W * .62) / (c.r * 2), 3.2, 15 * (o.zoom || 1));
    const maxAlt = 90 - Math.abs(LAT - c.c[1]) - .5, ground = hz - clamp(H * .05, 12, 28) * (o.zoom || 1) - 12;
    let want = Math.min(maxAlt, (room * .54) / k), xy, P;
    for (let turn = 0; turn < 6; turn++) { // choose the moment of the night when the whole figure clears the mountains
      const cosH = clamp((Math.sin(want * RAD) - Math.sin(LAT * RAD) * Math.sin(c.c[1] * RAD)) / (Math.cos(LAT * RAD) * Math.cos(c.c[1] * RAD)), -1, 1);
      const lst = c.c[0] + Math.acos(cosH) / RAD, z0 = altaz(c.c[0], c.c[1], lst)[1];
      xy = (ra, dec) => { const [al, az] = altaz(ra, dec, lst), dz = ((az - z0 + 540) % 360) - 180; return [cx + dz * k * Math.cos(al * RAD), hz - al * k, al]; };
      P = c.stars.map(st => xy(st[1], st[2]));
      const low = Math.max(...P.map(p => p[1])), high = Math.min(...P.map(p => p[1])), fix = low > ground ? (low - ground) / k : high < skyTop + 8 && low < ground - 6 ? -Math.min(skyTop + 8 - high, ground - low) / k : 0;
      if (Math.abs(fix) < .05 || (fix > 0 && want >= maxAlt)) break; want = clamp(want + fix, 1, maxAlt);
    }
    for (let i = 0; i < BG.length; i += 4) {
      const [x, y, al] = xy(BG[i], BG[i + 1]); if (al < 1 || x < -4 || x > W + 4 || y < -4 || y > hz) continue;
      const m = BG[i + 2], fade = clamp((hz - y) / 60, 0, 1);
      g.globalAlpha = clamp(.95 - m * .17, .16, .9) * fade; g.fillStyle = starTint(BG[i + 3]); g.beginPath(); g.arc(x, y, clamp(1.9 - m * .32, .5, 1.9) * (o.zoom || 1), 0, 7); g.fill();
    }
    g.globalAlpha = 1; g.lineWidth = o.zoom || 1; g.strokeStyle = NIGHT.line;
    c.lines.forEach(([a, b]) => { const on = lit[a] && lit[b]; g.globalAlpha = on ? .95 : .8; g.strokeStyle = on ? NIGHT.lamp : NIGHT.line; const [x1, y1] = P[a], [x2, y2] = P[b], L = Math.hypot(x2 - x1, y2 - y1) || 1, q = 6 / L; g.beginPath(); g.moveTo(x1 + (x2 - x1) * q, y1 + (y2 - y1) * q); g.lineTo(x2 - (x2 - x1) * q, y2 - (y2 - y1) * q); g.stroke(); });
    P.forEach(([x, y], i) => {
      const r = clamp(3.4 - c.stars[i][3] * .5, 1.6, 3.6) * (o.zoom || 1);
      if (lit[i]) { g.globalAlpha = 1; const q = r * 13; g.globalCompositeOperation = 'lighter'; g.drawImage(lampSprite(), x - q / 2, y - q / 2, q, q); g.globalCompositeOperation = 'source-over'; }
      g.globalAlpha = 1; g.fillStyle = lit[i] ? NIGHT.lampHot : NIGHT.moon; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    });
    g.globalAlpha = 1;
    // the mountains across the lake
    [[NIGHT.far, 7.1, clamp(H * .085, 22, 46) * (o.zoom || 1), 180 * (o.zoom || 1)], [NIGHT.near, 2.4, clamp(H * .05, 12, 28) * (o.zoom || 1), 120 * (o.zoom || 1)]].forEach(([col, seed, amp, sc]) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, hz + 1); for (let x = 0; x <= W + 3; x += 3) g.lineTo(x, hz - ridge(x / sc, seed, amp)); g.lineTo(W, hz + 1); g.fill(); });
    // water
    s = g.createLinearGradient(0, hz, 0, H); s.addColorStop(0, NIGHT.lakeTop); s.addColorStop(.4, '#101A42'); s.addColorStop(1, o.floor || NIGHT.lake); g.fillStyle = s; g.fillRect(0, hz, W, H - hz);
    g.strokeStyle = '#8FA0DA';
    for (let i = 0; i < 90; i++) { const v = Math.pow(frac(i * .7548776 + .13), 1.7), y = hz + 3 + v * (H - hz), x = frac(i * .618034 + .4) * W, w = 6 + v * 46; g.globalAlpha = .05 + .07 * (1 - v); g.lineWidth = .6 + v; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.stroke(); }
    g.globalAlpha = 1;
    // lamp positions: a low-discrepancy scatter, so the lake fills evenly from the first lamp to the last
    const bottom = H - (o.inset || 0), LH = Math.max(40, bottom - hz - 10), n = Math.max(1, o.lamps || 0), q = clamp(Math.sqrt(26 / n), .3, 1);
    lamps = []; let seed = 20261116; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const pts = [];
    for (let i = 0; i < n; i++) {
      let pick = [W > 760 ? .64 : .5, .52];
      if (i) { let far = -1; const tries = 3 + Math.min(6, i); for (let k = 0; k < tries; k++) { const u = rnd(), t = rnd(); let m = 9; for (let j = Math.max(0, i - 160); j < i; j++) { const du = (u - pts[j][0]) * W / LH, dt = t - pts[j][1], z = du * du + dt * dt; if (z < m) m = z; } if (m > far) { far = m; pick = [u, t]; } } }
      pts.push(pick);
      const v = Math.pow(pick[1], 1.9);
      lamps.push({ x: 10 + pick[0] * (W - 20), y: hz + 6 + v * LH, s: (o.zoom || 1) * (.24 + v * 1.12) * (q + (1 - q) * v * .55), p: rnd() * 6.28 });
    }
    lamps.sort((a, b) => a.y - b.y);
    if (o.fresh && lamps.length) { // the newest lamp is the first-row boat closest to the middle, so it is easy to see
      let best = 0, bd = 1e9; lamps.forEach((l, i) => { const d = Math.abs(l.x - W * (W > 760 ? .64 : .5)) + Math.abs(l.y - (hz + LH * .5)) * 1.4; if (d < bd) { bd = d; best = i; } }); lamps[best].fresh = true;
    }
  }
  function boat(l, on, a) {
    const w = 15 * l.s, y = l.y; if (l.s < .42) return;
    G.globalAlpha = .95; G.fillStyle = '#050A1C'; G.beginPath(); G.moveTo(l.x - w, y - 1.5 * l.s); G.quadraticCurveTo(l.x, y + 7.5 * l.s, l.x + w, y - 1.5 * l.s); G.quadraticCurveTo(l.x, y + 2.5 * l.s, l.x - w, y - 1.5 * l.s); G.fill();
    if (on) { G.globalAlpha = .5 * a; G.strokeStyle = NIGHT.lamp; G.lineWidth = .8; G.beginPath(); G.moveTo(l.x - w * .7, y + .3 * l.s); G.quadraticCurveTo(l.x, y + 3 * l.s, l.x + w * .7, y + .3 * l.s); G.stroke(); }
    G.globalAlpha = 1;
  }
  function draw(now) {
    G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; G.drawImage(base, 0, 0, W, H);
    const n = o.lamps || 0, tt = (now - t0) / 1000;
    if (!n) { const l = lamps[0]; l.s = 1.25; boat(l, false, 0); G.strokeStyle = NIGHT.dust; G.globalAlpha = .85; G.lineWidth = 1.2; G.beginPath(); G.moveTo(l.x, l.y - 1); G.lineTo(l.x, l.y - 9); G.stroke(); G.beginPath(); G.arc(l.x, l.y - 13, 4, 0, 7); G.stroke(); G.globalAlpha = 1; return; }
    for (const l of lamps) {
      let a = still ? .92 : .86 + .1 * Math.sin(tt * 2.1 + l.p) * Math.sin(tt * 3.3 + l.p * 2), grow = 1;
      if (l.fresh) { const q = still ? 1 : clamp((now - born) / 1100, 0, 1); grow = easeOut(q); a *= grow; }
      const ly = l.y - 8 * l.s; boat(l, a > .2, a);
      if (a <= 0) continue;
      G.globalCompositeOperation = 'lighter';
      const R = (9 + 47 * l.s) * (l.fresh ? .5 + .85 * grow : 1);
      G.globalAlpha = a * clamp(Math.sqrt(220 / Math.max(n, 220)), .55, 1); G.drawImage(lampSprite(), l.x - R, ly - R, R * 2, R * 2);
      // reflection: broken strokes under the lamp
      const len = 4 + Math.round(5 * l.s);
      for (let i = 0; i < len; i++) { const y = l.y + (4 + i * 5.2) * l.s, sway = still ? 0 : Math.sin(tt * 1.6 + i * .9 + l.p) * 1.6 * l.s, w = (7 - i * .52) * l.s * (i % 2 ? .7 : 1); if (y > H || w <= 0) break; G.globalAlpha = a * .46 * (1 - i / len); G.fillStyle = '#FFAE3F'; G.fillRect(l.x - w + sway, y, w * 2, Math.max(.9, 1.5 * l.s)); }
      if (l.fresh && !still) { const q = (now - born) / 2600; if (q > 0 && q < 1) for (let r = 0; r < 3; r++) { const z = clamp(q * 1.25 - r * .16, 0, 1); if (z <= 0 || z >= 1) continue; G.globalAlpha = .55 * (1 - z); G.strokeStyle = NIGHT.lamp; G.lineWidth = 1.6 * (1 - z) + .4; G.beginPath(); G.ellipse(l.x, l.y + 2, 90 * z * l.s + 6, 26 * z * l.s + 2, 0, 0, 7); G.stroke(); } }
      G.globalCompositeOperation = 'source-over';
    }
    G.globalAlpha = 1;
  }
  const loop = now => { if (!alive) return; raf = requestAnimationFrame(loop); if (!seen || document.hidden) return; const fresh = born && now - born < 2800; if (!fresh && now - last < 90) return; last = now; draw(now); };
  build(); draw(performance.now()); if (o.size) return () => {}; if (!still && (o.lamps || 0) > 0) raf = requestAnimationFrame(loop);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(e => { seen = e[0].isIntersecting; }) : null; io?.observe(canvas);
  let rw = canvas.clientWidth; const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { if (Math.abs(canvas.clientWidth - rw) < 2 && Math.abs(canvas.clientHeight - H) < 2) return; rw = canvas.clientWidth; build(); draw(performance.now()); }) : null; ro?.observe(canvas);
  return () => { alive = false; cancelAnimationFrame(raf); io?.disconnect(); ro?.disconnect(); };
}

/* ---------------------------------------------------------------- the chart: 64 concepts as 64 stars in eight constellations */
function chart(canvas, o) {
  // o: { states: {gid: ['lit'|'started'|'ready'|'later', ...]}, names: {gid: [..]}, title: gid => str, onGroup(gid), onStar(gid, i), still }
  const HOME = { ra: 166, dec: -15, k: 0 };
  let W, H, G, v, target = null, from = null, t0 = 0, raf = 0, sel = o.group || null, star = -1, alive = true;
  const homeK = () => Math.min(W, H) * .5 / (2 * Math.sin(97 * RAD / 2)) * .985;
  const viewFor = gid => { if (!gid) return { ...HOME, k: homeK() }; const c = consOf(gid); return { ra: c.c[0], dec: c.c[1], k: Math.min(W * .36, H * .36) / (2 * Math.sin(c.r * RAD / 2)) }; };
  const proj = (ra, dec) => { // Lambert azimuthal equal-area; east to the left, as in the sky
    const l = (ra - v.ra) * RAD, d = dec * RAD, d0 = v.dec * RAD, cc = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(l);
    const q = Math.sqrt(2 / Math.max(1e-6, 1 + cc)); return [W / 2 - v.k * q * Math.cos(d) * Math.sin(l), H / 2 - v.k * q * (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(l)), cc];
  };
  const font = (px, w = 400, f = '"Atkinson Hyperlegible Next",system-ui,sans-serif') => `${w} ${px}px ${f}`;
  function draw() {
    const g = G, z = clamp(Math.log(v.k / homeK()) / Math.log(6), 0, 1), disc = Math.min(W, H) * .5 - 1;
    g.clearRect(0, 0, W, H); g.save();
    // round planisphere at home; the frame opens into the full panel when zoomed in
    const R = disc + z * Math.hypot(W, H); g.beginPath(); g.arc(W / 2, H / 2, R, 0, 7); g.clip();
    const s = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * .6); s.addColorStop(0, '#18245A'); s.addColorStop(1, '#0A1230'); g.fillStyle = s; g.fillRect(0, 0, W, H);
    g.lineWidth = 1; g.strokeStyle = '#6F80BC';
    const line = pts => { let pen = false; g.beginPath(); pts.forEach(([r, d]) => { const [x, y, cc] = proj(r, d); if (cc < -.6) { pen = false; return; } pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; }); g.stroke(); };
    g.globalAlpha = o.mini ? 0 : .16; if (!o.mini) for (let r = 0; r < 360; r += 30) line(Array.from({ length: 33 }, (_, i) => [r, -80 + i * 5])); if (!o.mini) for (let d = -60; d <= 60; d += 30) line(Array.from({ length: 73 }, (_, i) => [i * 5, d]));
    for (let i = 0; i < BG.length; i += 4) { const [x, y, cc] = proj(BG[i], BG[i + 1]); if (cc < -.5 || x < 0 || x > W || y < 0 || y > H) continue; const m = BG[i + 2]; if (o.mini && m > 3) continue; g.globalAlpha = clamp(.75 - m * .15, .12, .75); g.fillStyle = starTint(BG[i + 3]); g.beginPath(); g.arc(x, y, clamp((1.5 - m * .24) * (1 + z * .7), .45, 2.4), 0, 7); g.fill(); }
    const boxes = [];
    CONS.forEach(c => {
      const st = o.states[c.id] || [], on = !sel || sel === c.id, P = c.stars.map(s => proj(s[1], s[2]));
      c.lines.forEach(([a, b]) => { const L_ = v => v === 'lit' || v === 'revise', lit = L_(st[a]) && L_(st[b]); g.globalAlpha = (on ? 1 : .35) * (lit ? .95 : .55); g.strokeStyle = lit ? NIGHT.lamp : '#8494D0'; g.lineWidth = lit ? 1.5 : 1; const [x1, y1] = P[a], [x2, y2] = P[b], L = Math.hypot(x2 - x1, y2 - y1) || 1, q = Math.min(.3, (3 + z * 8) / L); g.beginPath(); g.moveTo(x1 + (x2 - x1) * q, y1 + (y2 - y1) * q); g.lineTo(x2 - (x2 - x1) * q, y2 - (y2 - y1) * q); g.stroke(); });
      P.forEach(([x, y], i) => {
        const r = clamp(2.5 - c.stars[i][3] * .32, 1.2, 2.7) * (1 + z * 1.5) * (o.mini ? .55 : 1), q = st[i];
        g.globalAlpha = on ? 1 : .45;
        if (q === 'lit') { const d = r * 12; g.globalCompositeOperation = 'lighter'; g.drawImage(lampSprite(), x - d / 2, y - d / 2, d, d); g.globalCompositeOperation = 'source-over'; g.fillStyle = NIGHT.lampHot; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
        else if (q === 'revise') { g.strokeStyle = '#FF9E6B'; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, r * 1.5, 0, 7); g.stroke(); g.fillStyle = NIGHT.lamp; g.beginPath(); g.arc(x, y, r * .6, 0, 7); g.fill(); }
        else if (q === 'pending') { g.strokeStyle = NIGHT.lamp; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, r * 1.25, 0, 7); g.stroke(); g.fillStyle = NIGHT.lamp; g.beginPath(); g.arc(x, y, r * 1.25, Math.PI / 2, Math.PI * 1.5); g.fill(); }
        else if (q === 'started') { g.fillStyle = NIGHT.lamp; g.beginPath(); g.arc(x, y, r * .55, 0, 7); g.fill(); g.strokeStyle = NIGHT.lamp; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, r * 1.25, 0, 7); g.stroke(); }
        else if (q === 'ready') { g.fillStyle = NIGHT.moon; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
        else { g.fillStyle = '#7F8EC4'; g.beginPath(); g.arc(x, y, r * .8, 0, 7); g.fill(); }
        if (sel === c.id && star === i) { g.globalAlpha = 1; g.strokeStyle = NIGHT.moon; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.stroke(); }
      });
      if (!sel && z < .25 && !o.mini) { // names on the whole-sky view
        const nm = o.title(c.id), fs = W < 480 ? 12.5 : 15; g.font = font(fs, 600); g.textAlign = 'center'; const wd = g.measureText(nm).width, pos = { found: [0, 1], ret: [0, 1], use: [.1, 1], serve: [0, -1], safe: [.12, 2.7], train: [-.15, -1], eval: [0, -1], llm: [0, 1] }[c.id];
        const ys = P.map(p => p[1]), xs = P.map(p => p[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2 + pos[0] * wd, cy = pos[1] > 0 ? Math.max(...ys) + fs * 1.35 * pos[1] : Math.min(...ys) - fs * .75;
        const mx = Math.sqrt(Math.max(0, disc * disc - (cy - H / 2) ** 2)) - wd / 2 - 10, tx = clamp(cx, W / 2 - mx, W / 2 + mx); g.globalAlpha = 1 - z * 4; g.fillStyle = NIGHT.moon; g.fillText(nm, tx, cy);
      }
      if (sel === c.id && z > .3) { // concept names next to their stars, skipping any that would collide
        const names = o.names[c.id] || [], fs = W < 480 ? 13 : 15; g.font = font(fs, 500); g.textAlign = 'left'; g.globalAlpha = clamp((z - .3) * 3, 0, 1);
        P.forEach(([x, y]) => boxes.push([x - 6, y - 6, x + 6, y + 6]));
        const order = names.map((_, i) => i).sort((a, b) => (b === star) - (a === star));
        order.forEach(i => { let nm = names[i]; const max = W < 480 ? W * .53 : 260; while (g.measureText(nm).width > max && nm.length > 6) nm = nm.slice(0, -2).trimEnd() + '…'.slice(0, 1), nm = nm.replace(/…+$/, '…'); const w = g.measureText(nm).width, [x, y] = P[i], off = 13;
          for (const [lx, ly] of [[x + off, y + 4], [x - off - w, y + 4], [x - w / 2, y + off + fs * .7], [x - w / 2, y - off], [x + off, y + 18], [x + off, y - 12], [x - off - w, y + 18], [x - off - w, y - 12]]) { const b = [lx - 3, ly - fs, lx + w + 3, ly + 5]; if (b[0] < 4 || b[2] > W - 4 || b[1] < 4 || b[3] > H - 4) continue; if (boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue; boxes.push(b); g.fillStyle = i === star ? NIGHT.lamp : st[i] === 'lit' ? NIGHT.lampHot : NIGHT.moon; g.fillText(nm, lx, ly); break; } });
      }
    });
    g.restore();
    if (z < .4) { g.globalAlpha = 1 - z * 2.5; g.strokeStyle = '#8494D0'; g.lineWidth = 1.5; g.beginPath(); g.arc(W / 2, H / 2, disc, 0, 7); g.stroke(); g.globalAlpha = 1; }
  }
  const step = now => { if (!alive || !target) return; const q = clamp((now - t0) / 850, 0, 1), e = easeIO(q); v = { ra: from.ra + (target.ra - from.ra) * e, dec: from.dec + (target.dec - from.dec) * e, k: Math.exp(Math.log(from.k) + (Math.log(target.k) - Math.log(from.k)) * e) }; draw(); if (q < 1) raf = requestAnimationFrame(step); else target = null; };
  function go(gid, i = -1) { sel = gid || null; star = i; const n = viewFor(sel); cancelAnimationFrame(raf); if (o.still) { v = n; draw(); return; } from = v; target = n; t0 = performance.now(); raf = requestAnimationFrame(step); }
  const size = () => { const f = fit(canvas); G = f.g; W = f.w; H = f.h; v = viewFor(sel); draw(); };
  const tap = e => {
    const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, bd = 1e9;
    CONS.forEach(c => c.stars.forEach((s, i) => { const [px, py] = proj(s[1], s[2]), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = [c.id, i]; } }));
    if (!best) return; if (!sel) { if (bd < 70) o.onGroup(best[0]); return; } if (best[0] === sel && bd < 44) o.onStar(sel, best[1]);
  };
  canvas.addEventListener('click', tap); size();
  if (document.fonts?.ready) document.fonts.ready.then(() => alive && draw());
  let rw = W, rh = H; const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { if (Math.abs(canvas.clientWidth - rw) < 2 && Math.abs(canvas.clientHeight - rh) < 2) return; rw = canvas.clientWidth; rh = canvas.clientHeight; size(); }) : null; ro?.observe(canvas);
  return { go, mark(i) { star = i; draw(); }, destroy() { alive = false; cancelAnimationFrame(raf); ro?.disconnect(); canvas.removeEventListener('click', tap); } };
}
window.OrbitSky = { lake, chart, CONS, consOf };
})();
