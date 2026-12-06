/* 每件「對得上的部位」：座標在 5% 刻度與放大圖上目測（±1%）；偏差由 golden.js 即時計算。部位以 2.5% 內為準。 */
window.REN_GROUPS = {"head": {"zh": "頭部", "en": "Head"}, "face": {"zh": "臉部五官", "en": "Facial features"}, "hand": {"zh": "手部", "en": "Hands"}, "upper": {"zh": "上半身", "en": "Upper body"}, "limb": {"zh": "肢體", "en": "Limbs"}, "focus": {"zh": "視線焦點", "en": "Focal point"}, "struct": {"zh": "結構與背景", "en": "Structure"}};
window.REN_PARTS = {
"monalisa": {
"flip": [
0,
1
],
"zooms": [
{
"zh": "臉部與頭部",
"en": "Face and head",
"r": [
0.28,
0.07,
0.72,
0.43
]
}
],
"parts": [
{
"g": "head",
"zh": "頭紗與髮的左外緣（畫面左側）",
"en": "Outer left edge of the veil and hair (viewer’s left)",
"t": "vl",
"v": 0.305,
"nz": "頭紗外緣靠近縱向分割線。",
"ne": "The outer edge of the veil lies near a vertical grid line.",
"z": 0
},
{
"g": "face",
"zh": "雙眼連線",
"en": "Line through the eyes",
"t": "hl",
"v": 0.237,
"nz": "兩眼瞳孔在同一條水平線上，落在最上方的橫向分割線。",
"ne": "Both pupils sit on one horizontal, on the topmost horizontal grid line.",
"z": 0
},
{
"g": "face",
"zh": "鼻尖",
"en": "Tip of the nose",
"t": "hl",
"v": 0.29600000000000004,
"nz": "鼻尖的高度貼在第三條橫向分割線。",
"ne": "The nose tip sits on the third horizontal grid line.",
"z": 0
},
{
"g": "face",
"zh": "畫面左眼的外眼角",
"en": "Outer corner of the left eye (viewer’s left)",
"t": "vl",
"v": 0.384,
"nz": "外眼角落在縱向分割線上。",
"ne": "The outer eye corner lies on a vertical grid line.",
"z": 0
}
]
},
"lastsupper": {
"flip": [
0,
0
],
"zooms": [
{
"zh": "三扇窗與耶穌",
"en": "The three windows and Christ",
"r": [
0.34,
0.3,
0.7,
0.6
]
}
],
"parts": [
{
"g": "struct",
"zh": "三扇後窗的上緣",
"en": "Top edge of the three back windows",
"t": "hl",
"v": 0.384,
"nz": "三扇窗的上緣落在橫向分割線，把牆面與下方人物帶分開。",
"ne": "The tops of the windows lie on a horizontal grid line, separating the wall from the band of figures.",
"z": 0
},
{
"g": "struct",
"zh": "右窗的右緣",
"en": "Right edge of the right window",
"t": "vl",
"v": 0.618,
"nz": "右窗右緣貼在縱向分割線，與中央耶穌的窗構成節奏。",
"ne": "The right window’s edge meets a vertical grid line, setting a rhythm with the central window behind Christ.",
"z": 0
},
{
"g": "struct",
"zh": "三扇窗的整體方框",
"en": "Box around the three windows",
"t": "box",
"x0": 0.385,
"y0": 0.384,
"x1": 0.618,
"y1": 0.5,
"nz": "方框的上緣與右緣同時落在分割線上（2/4 邊）。",
"ne": "The box’s top and right edges both fall on grid lines (2 of 4 edges).",
"z": 0
}
]
},
"rocks": {
"flip": [
1,
0
],
"zooms": [
{
"zh": "天使、嬰孩與聖母的手",
"en": "Angel, infants and the Virgin’s hand",
"r": [
0.5,
0.45,
1.0,
0.92
]
}
],
"parts": [
{
"g": "head",
"zh": "天使的臉（中線）",
"en": "Face of the angel (centre line)",
"t": "vl",
"v": 0.74,
"nz": "天使臉部的中線靠近縱向分割線。",
"ne": "The centre line of the angel’s face lies near a vertical grid line.",
"z": 0
},
{
"g": "head",
"zh": "嬰孩的側臉（前額到鼻）",
"en": "Profile of the infant (forehead to nose)",
"t": "vl",
"v": 0.62,
"nz": "嬰孩的側臉輪廓貼在縱向分割線。",
"ne": "The infant’s profile follows a vertical grid line.",
"z": 0
},
{
"g": "head",
"zh": "嬰孩的頭頂",
"en": "Top of the infant’s head",
"t": "hl",
"v": 0.7090000000000001,
"nz": "頭頂落在橫向分割線上。",
"ne": "The crown of the head sits on a horizontal grid line.",
"z": 0
},
{
"g": "hand",
"zh": "聖母伸出的手",
"en": "The Virgin’s outstretched hand",
"t": "hl",
"v": 0.598,
"nz": "手的高度靠近最上方的橫向分割線。",
"ne": "The hand’s height is close to the uppermost horizontal grid line.",
"z": 0
},
{
"g": "hand",
"zh": "嬰孩舉起的手",
"en": "Raised hand of the infant",
"t": "hl",
"v": 0.725,
"nz": "舉起的手落在橫向分割線附近。",
"ne": "The raised hand sits next to a horizontal grid line.",
"z": 0
}
]
},
"venus": {
"flip": [
1,
1
],
"zooms": [
{
"zh": "貝殼",
"en": "The shell",
"r": [
0.12,
0.5,
0.72,
0.95
]
},
{
"zh": "風神與花神",
"en": "The wind gods",
"r": [
0.1,
0.0,
0.5,
0.4
]
}
],
"parts": [
{
"g": "head",
"zh": "西風神臉部的左緣",
"en": "Left edge of Zephyr’s face",
"t": "vl",
"v": 0.305,
"nz": "臉的左緣靠近縱向分割線。",
"ne": "The left edge of his face is close to a vertical grid line.",
"z": 1
},
{
"g": "head",
"zh": "克洛莉絲臉部的右緣",
"en": "Right edge of Chloris’s face",
"t": "vl",
"v": 0.381,
"nz": "臉的右緣貼在縱向分割線。",
"ne": "The right edge of her face lies on a vertical grid line.",
"z": 1
},
{
"g": "struct",
"zh": "貝殼的上緣",
"en": "Top edge of the shell",
"t": "hl",
"v": 0.622,
"nz": "貝殼上緣貼在橫向分割線，螺旋收斂在貝殼裡。",
"ne": "The shell’s upper rim meets a horizontal grid line; the spiral winds into the shell.",
"z": 0
},
{
"g": "struct",
"zh": "貝殼的左緣",
"en": "Left edge of the shell",
"t": "vl",
"v": 0.24600000000000002,
"nz": "貝殼左緣靠近縱向分割線。",
"ne": "The shell’s left edge is close to a vertical grid line.",
"z": 0
}
]
},
"primavera": {
"flip": [
0,
0
],
"zooms": [
{
"zh": "中央人物、花神與克洛莉絲",
"en": "Venus, Flora and Chloris",
"r": [
0.42,
0.12,
0.88,
0.65
]
}
],
"parts": [
{
"g": "head",
"zh": "花神頭冠的頂端",
"en": "Top of Flora’s flower crown",
"t": "hl",
"v": 0.298,
"nz": "花冠頂端靠近橫向分割線。",
"ne": "The crown’s top is close to a horizontal grid line.",
"z": 0
},
{
"g": "face",
"zh": "中央人物的眼線",
"en": "Eye line of the central figure",
"t": "hl",
"v": 0.265,
"nz": "中央人物的雙眼高度靠近橫向分割線。",
"ne": "Her eye level lies near a horizontal grid line.",
"z": 0
},
{
"g": "face",
"zh": "克洛莉絲的臉",
"en": "Face of Chloris",
"t": "pt",
"x": 0.736,
"y": 0.379,
"nz": "臉部落在一條縱線與一條橫線的交點附近。",
"ne": "Her face sits near the crossing of a vertical and a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "花神身體的左緣",
"en": "Left outline of Flora’s body",
"t": "vl",
"v": 0.608,
"nz": "花神的左臂與身體輪廓沿著縱向分割線。",
"ne": "Flora’s left arm and body outline follow a vertical grid line.",
"z": 0
}
]
},
"athens": {
"flip": [
0,
0
],
"zooms": [
{
"zh": "拱門、壁柱與壁龕",
"en": "Arches, pilaster and niche",
"r": [
0.4,
0.08,
1.0,
0.6
]
}
],
"parts": [
{
"g": "head",
"zh": "右側雕像（雅典娜）的頭部",
"en": "Head of the right statue (Athena)",
"t": "hl",
"v": 0.237,
"nz": "雕像頭部的高度落在橫向分割線上。",
"ne": "The statue’s head sits at the height of a horizontal grid line.",
"z": 0
},
{
"g": "struct",
"zh": "中景拱圈的頂端",
"en": "Top of the middle arch",
"t": "hl",
"v": 0.27399999999999997,
"nz": "中景拱圈的頂端貼在橫向分割線。",
"ne": "The crown of the middle arch meets a horizontal grid line.",
"z": 0
},
{
"g": "struct",
"zh": "右側壁柱的左緣",
"en": "Left edge of the right pilaster",
"t": "vl",
"v": 0.62,
"nz": "壁柱左緣貼在縱向分割線。",
"ne": "The pilaster’s left edge lies on a vertical grid line.",
"z": 0
},
{
"g": "struct",
"zh": "雕像壁龕的左緣",
"en": "Left edge of the statue niche",
"t": "vl",
"v": 0.763,
"nz": "壁龕左緣貼在縱向分割線。",
"ne": "The niche’s left edge lies on a vertical grid line.",
"z": 0
}
]
},
"sistine": {
"flip": [
0,
1
],
"zooms": [
{
"zh": "聖嬰與聖西斯都",
"en": "The Child and Pope Sixtus II",
"r": [
0.0,
0.05,
0.65,
0.5
]
}
],
"parts": [
{
"g": "head",
"zh": "聖嬰臉部的中線",
"en": "Centre line of the Child’s face",
"t": "vl",
"v": 0.39799999999999996,
"nz": "聖嬰臉部中線靠近縱向分割線。",
"ne": "The centre line of the Child’s face is near a vertical grid line.",
"z": 0
},
{
"g": "face",
"zh": "聖西斯都二世的眼線",
"en": "Eye line of Pope Sixtus II",
"t": "hl",
"v": 0.38799999999999996,
"nz": "眼睛的高度貼在橫向分割線。",
"ne": "His eye level lies on a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "聖嬰身體的左緣",
"en": "Left edge of the Child’s body",
"t": "vl",
"v": 0.295,
"nz": "身體左緣貼在縱向分割線。",
"ne": "The body’s left edge lies on a vertical grid line.",
"z": 0
},
{
"g": "focus",
"zh": "螺旋收斂點：聖嬰的左肘",
"en": "Spiral eye: the Child’s elbow",
"t": "pt",
"x": 0.295,
"y": 0.273,
"nz": "螺旋的收斂點落在聖嬰手臂的肘部附近。",
"ne": "The spiral’s end falls beside the Child’s elbow.",
"z": 0
}
]
},
"adam": {
"flip": [
1,
0
],
"zooms": [
{
"zh": "兩人的指尖與眼睛",
"en": "The fingertips and eyes",
"r": [
0.0,
0.15,
0.75,
0.65
]
}
],
"parts": [
{
"g": "face",
"zh": "上帝的眼睛",
"en": "God’s eye",
"t": "hl",
"v": 0.243,
"nz": "上帝的眼睛靠近最上方的橫向分割線。",
"ne": "God’s eye sits near the topmost horizontal grid line.",
"z": 0
},
{
"g": "face",
"zh": "上帝的鼻子",
"en": "God’s nose",
"t": "hl",
"v": 0.276,
"nz": "鼻子落在第二條橫向分割線附近。",
"ne": "His nose lies near the second horizontal grid line.",
"z": 0
},
{
"g": "hand",
"zh": "兩根指尖之間的空隙",
"en": "The gap between the two fingertips",
"t": "vl",
"v": 0.38,
"nz": "指尖相對的空隙正好在縱向分割線上。",
"ne": "The gap between the fingertips lies right on a vertical grid line.",
"z": 0
},
{
"g": "hand",
"zh": "亞當食指的指尖",
"en": "Tip of Adam’s index finger",
"t": "vl",
"v": 0.374,
"nz": "指尖落在同一條縱線附近。",
"ne": "The fingertip is just beside the same vertical line.",
"z": 0
}
]
},
"baptism": {
"flip": [
0,
0
],
"zooms": [
{
"zh": "基督、約翰與大樹",
"en": "Christ, John and the tree",
"r": [
0.15,
0.38,
0.8,
0.95
]
}
],
"parts": [
{
"g": "upper",
"zh": "基督左臂的外緣",
"en": "Outer edge of Christ’s arm (viewer’s left)",
"t": "vl",
"v": 0.385,
"nz": "手臂外緣與樹幹右緣落在同一條縱線。",
"ne": "The arm’s outer edge shares the vertical line of the trunk’s right edge.",
"z": 0
},
{
"g": "upper",
"zh": "約翰的腰帶",
"en": "John’s belt",
"t": "hl",
"v": 0.623,
"nz": "腰帶貼在橫向分割線附近。",
"ne": "His belt lies near a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "基督腰布的下緣",
"en": "Lower hem of Christ’s loincloth",
"t": "hl",
"v": 0.759,
"nz": "腰布下緣靠近橫向分割線。",
"ne": "The loincloth’s hem is near a horizontal grid line.",
"z": 0
},
{
"g": "struct",
"zh": "樹幹的左緣",
"en": "Left edge of the tree trunk",
"t": "vl",
"v": 0.276,
"nz": "樹幹左緣貼在縱向分割線。",
"ne": "The trunk’s left edge lies on a vertical grid line.",
"z": 0
}
]
},
"trinity": {
"flip": [
0,
0
],
"zooms": [
{
"zh": "聖母、聖約翰與十字架下方",
"en": "Mary, John and the foot of the cross",
"r": [
0.0,
0.55,
1.0,
0.95
]
}
],
"parts": [
{
"g": "face",
"zh": "聖母臉部的中線",
"en": "Centre line of Mary’s face",
"t": "vl",
"v": 0.308,
"nz": "臉部中線靠近縱向分割線。",
"ne": "The centre line of her face is near a vertical grid line.",
"z": 0
},
{
"g": "hand",
"zh": "聖母舉起的手",
"en": "Mary’s raised hand",
"t": "pt",
"x": 0.381,
"y": 0.71,
"nz": "指尖落在縱線與橫線的交點附近。",
"ne": "Her fingertips sit near a crossing of grid lines.",
"z": 0
},
{
"g": "hand",
"zh": "聖約翰合十的手",
"en": "John’s joined hands",
"t": "hl",
"v": 0.728,
"nz": "雙手的高度貼在橫向分割線。",
"ne": "The height of his hands lies on a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "基督腰布的上緣",
"en": "Upper edge of Christ’s loincloth",
"t": "hl",
"v": 0.615,
"nz": "腰布上緣貼在橫向分割線。",
"ne": "The loincloth’s upper edge lies on a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "聖母長袍的左緣",
"en": "Left edge of Mary’s robe",
"t": "vl",
"v": 0.23399999999999999,
"nz": "長袍左緣貼在縱向分割線。",
"ne": "The robe’s left edge lies on a vertical grid line.",
"z": 0
},
{
"g": "limb",
"zh": "基督的雙腳",
"en": "Christ’s feet",
"t": "hl",
"v": 0.77,
"nz": "雙腳靠近橫向分割線。",
"ne": "His feet lie near a horizontal grid line.",
"z": 0
}
]
},
"urbino": {
"flip": [
1,
0
],
"zooms": [
{
"zh": "頭部與胸部",
"en": "Head and chest",
"r": [
0.0,
0.22,
0.55,
0.85
]
}
],
"parts": [
{
"g": "head",
"zh": "頭部的方框",
"en": "Box around the head",
"t": "box",
"x0": 0.131,
"y0": 0.303,
"x1": 0.235,
"y1": 0.45899999999999996,
"nz": "方框的上緣與右緣落在分割線上（2/4 邊）。",
"ne": "The box’s top and right edges fall on grid lines (2 of 4 edges).",
"z": 0
},
{
"g": "head",
"zh": "髮頂",
"en": "Crown of the hair",
"t": "hl",
"v": 0.303,
"nz": "髮頂靠近橫向分割線。",
"ne": "The crown of the hair is near a horizontal grid line.",
"z": 0
},
{
"g": "head",
"zh": "臉的右緣（耳環處）",
"en": "Right edge of the face (at the earring)",
"t": "vl",
"v": 0.235,
"nz": "臉的右緣貼在縱向分割線。",
"ne": "The right edge of the face lies on a vertical grid line.",
"z": 0
},
{
"g": "face",
"zh": "雙眼連線",
"en": "Line through the eyes",
"t": "hl",
"v": 0.384,
"nz": "兩眼落在橫向分割線上。",
"ne": "Both eyes sit on a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "胸部（乳頭的位置）",
"en": "Chest (position of the nipple)",
"t": "vl",
"v": 0.25,
"nz": "胸部靠近縱向分割線。",
"ne": "The chest lies near a vertical grid line.",
"z": 0
}
]
},
"david": {
"flip": [
0,
1
],
"zooms": [
{
"zh": "頭部、肩與胸",
"en": "Head, shoulders and chest",
"r": [
0.12,
0.04,
0.75,
0.48
]
}
],
"parts": [
{
"g": "head",
"zh": "耳朵",
"en": "The ear",
"t": "vl",
"v": 0.375,
"nz": "耳朵靠近縱向分割線。",
"ne": "The ear is near a vertical grid line.",
"z": 0
},
{
"g": "upper",
"zh": "肩線",
"en": "Shoulder line",
"t": "hl",
"v": 0.24,
"nz": "肩線落在橫向分割線上。",
"ne": "The shoulder line sits on a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "兩側乳頭連線",
"en": "Line through the nipples",
"t": "hl",
"v": 0.301,
"nz": "兩個乳頭落在橫向分割線附近。",
"ne": "The nipples lie close to a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "左臂的外緣（畫面左）",
"en": "Outer edge of the arm (viewer’s left)",
"t": "vl",
"v": 0.233,
"nz": "手臂外緣貼在縱向分割線。",
"ne": "The arm’s outer edge lies on a vertical grid line.",
"z": 0
},
{
"g": "limb",
"zh": "舉起前臂的下緣",
"en": "Lower edge of the raised forearm",
"t": "hl",
"v": 0.368,
"nz": "前臂下緣靠近橫向分割線。",
"ne": "The forearm’s lower edge is near a horizontal grid line.",
"z": 0
}
]
},
"pieta": {
"flip": [
0,
1
],
"zooms": [
{
"zh": "基督的腳與聖母的手",
"en": "Christ’s feet and Mary’s hand",
"r": [
0.4,
0.35,
1.0,
0.92
]
}
],
"parts": [
{
"g": "hand",
"zh": "聖母伸出的手",
"en": "Mary’s open hand",
"t": "vl",
"v": 0.742,
"nz": "手的位置靠近縱向分割線。",
"ne": "The open hand lies near a vertical grid line.",
"z": 0
},
{
"g": "limb",
"zh": "基督右腳的趾尖",
"en": "Toes of Christ’s right foot",
"t": "hl",
"v": 0.716,
"nz": "趾尖靠近橫向分割線。",
"ne": "The toes lie close to a horizontal grid line.",
"z": 0
},
{
"g": "limb",
"zh": "基督另一腳的趾尖",
"en": "Toes of Christ’s other foot",
"t": "hl",
"v": 0.774,
"nz": "另一腳的趾尖也靠近橫向分割線。",
"ne": "The other foot’s toes also lie near a horizontal grid line.",
"z": 0
},
{
"g": "focus",
"zh": "螺旋收斂點：基督的腳跟",
"en": "Spiral eye: Christ’s heel",
"t": "pt",
"x": 0.725,
"y": 0.71,
"nz": "螺旋收斂在基督垂下的腳上，視線最後停在那裡。",
"ne": "The spiral ends on Christ’s hanging foot, where the eye comes to rest.",
"z": 0
}
]
},
"moses": {
"flip": [
1,
1
],
"zooms": [
{
"zh": "頭部與右臂",
"en": "Head and right arm",
"r": [
0.3,
0.08,
0.95,
0.6
]
}
],
"parts": [
{
"g": "face",
"zh": "鼻尖",
"en": "Tip of the nose",
"t": "hl",
"v": 0.239,
"nz": "鼻尖落在橫向分割線上。",
"ne": "The nose tip sits on a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "右肩線",
"en": "Right shoulder line",
"t": "hl",
"v": 0.304,
"nz": "肩線靠近橫向分割線。",
"ne": "The shoulder line is close to a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "右臂的內緣",
"en": "Inner edge of the right arm",
"t": "vl",
"v": 0.625,
"nz": "手臂內緣靠近縱向分割線。",
"ne": "The arm’s inner edge is near a vertical grid line.",
"z": 0
},
{
"g": "upper",
"zh": "右肘的外緣",
"en": "Outer edge of the right elbow",
"t": "vl",
"v": 0.763,
"nz": "手肘外緣貼在縱向分割線。",
"ne": "The elbow’s outer edge lies on a vertical grid line.",
"z": 0
}
]
},
"donatello": {
"flip": [
0,
1
],
"zooms": [
{
"zh": "上半身與雙手",
"en": "Upper body and hands",
"r": [
0.1,
0.0,
0.85,
0.55
]
}
],
"parts": [
{
"g": "hand",
"zh": "劍柄",
"en": "Sword hilt",
"t": "vl",
"v": 0.273,
"nz": "劍柄貼在縱向分割線。",
"ne": "The sword hilt lies on a vertical grid line.",
"z": 0
},
{
"g": "hand",
"zh": "握劍的手",
"en": "The hand holding the sword",
"t": "hl",
"v": 0.395,
"nz": "握劍的手落在橫向分割線上。",
"ne": "The hand on the sword sits on a horizontal grid line.",
"z": 0
},
{
"g": "hand",
"zh": "叉腰的拳頭",
"en": "The fist on the hip",
"t": "hl",
"v": 0.365,
"nz": "拳頭靠近橫向分割線。",
"ne": "The fist on the hip lies close to a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "鎖骨（胸上緣）",
"en": "Collarbone (top of the chest)",
"t": "hl",
"v": 0.24,
"nz": "鎖骨落在橫向分割線附近。",
"ne": "The collarbones sit near a horizontal grid line.",
"z": 0
},
{
"g": "upper",
"zh": "軀幹的左緣",
"en": "Left side of the torso",
"t": "vl",
"v": 0.38799999999999996,
"nz": "軀幹左緣靠近縱向分割線。",
"ne": "The torso’s left side is near a vertical grid line.",
"z": 0
},
{
"g": "upper",
"zh": "左臂的外緣（畫面左）",
"en": "Outer edge of the arm (viewer’s left)",
"t": "vl",
"v": 0.29600000000000004,
"nz": "手臂外緣靠近縱向分割線。",
"ne": "The arm’s outer edge is near a vertical grid line.",
"z": 0
}
]
}
};
