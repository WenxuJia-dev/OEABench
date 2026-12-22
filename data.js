const cases = [
  {
    "id": "VN",
    "question": "While a person is visible stirring a red liquid with a wooden spoon in a glass measuring cup, what background non-speech sound actually occurs in the audio?",
    "options": [
      [
        "Crickets chirping",
        "Other segment"
      ],
      [
        "Keyboard typing",
        "Other segment"
      ],
      [
        "Liquid being stirred in a container",
        "Visual distractor"
      ],
      [
        "A dog barking",
        "Speech distractor"
      ],
      [
        "A door knocker striking a wooden door",
        "Reference answer"
      ]
    ],
    "windows": [
      [
        0,
        6.916666666666667
      ],
      [
        6.916666666666667,
        13.875
      ],
      [
        13.875,
        20.791666666666668
      ]
    ],
    "slot": 0
  },
  {
    "id": "SN",
    "question": "When the speaker says, \"Perhaps I think I hear glass shattering.\", what background non-speech sound is actually occurring?",
    "options": [
      [
        "A cow bellowing",
        "Other segment"
      ],
      [
        "A wooden spoon scraping against a bowl",
        "Visual distractor"
      ],
      [
        "A dog barking",
        "Other segment"
      ],
      [
        "Glass shattering",
        "Speech distractor"
      ],
      [
        "A crackling fire",
        "Reference answer"
      ]
    ],
    "windows": [
      [
        0,
        5.166666666666667
      ],
      [
        5.166666666666667,
        10.333333333333334
      ],
      [
        10.333333333333334,
        15.5
      ]
    ],
    "slot": 1
  },
  {
    "id": "SV",
    "question": "During the segment where the speaker says, “Her earrings are tiny studs,” which visual descriptions are correct?",
    "options": [
      [
        "A woman wearing small stud earrings is speaking.",
        "Speech distractor"
      ],
      [
        "A man is gesturing in front of a blue wall with logos.",
        "Other segment"
      ],
      [
        "Tree branches are swaying in the background.",
        "Sound distractor"
      ],
      [
        "A woman wearing a solid plain t-shirt is speaking into a microphone.",
        "Near content"
      ],
      [
        "A woman wearing hoop earrings is speaking into a microphone.",
        "Reference answer"
      ],
      [
        "Three men are standing on a stage before a large screen.",
        "Other segment"
      ]
    ],
    "windows": [
      [
        0,
        4.041666666666667
      ],
      [
        4.041666666666667,
        8.083333333333334
      ],
      [
        8.083333333333334,
        12.166666666666666
      ]
    ],
    "slot": 1
  },
  {
    "id": "NV",
    "question": "When the dog is barking, which visual descriptions apply to that segment? Select all that apply; one or more may be correct.",
    "options": [
      [
        "A dog is barking.",
        "Sound distractor"
      ],
      [
        "A woman is holding a lipstick tube toward the camera.",
        "Reference answer"
      ],
      [
        "A woman is holding a small black dog.",
        "Other segment"
      ],
      [
        "The woman is holding a red lipstick tube.",
        "Speech distractor"
      ],
      [
        "A woman wears a white tank top.",
        "Other segment"
      ],
      [
        "The lipstick tube is yellow.",
        "Near content"
      ]
    ],
    "windows": [
      [
        0,
        4.833333333333333
      ],
      [
        4.833333333333333,
        9.666666666666666
      ],
      [
        9.666666666666666,
        14.5
      ]
    ],
    "slot": 1
  },
  {
    "id": "VS",
    "question": "What does the voiceover say while hands open the packaging for a Jawbone UP24 device?",
    "options": [
      [
        "Did you hear someone squeeze a small brown squishy object nearby?",
        "Visual distractor"
      ],
      [
        "Did you hear the wooden door creak?",
        "Reference answer"
      ],
      [
        "I think I heard electronic timer or alarm.",
        "Sound distractor"
      ],
      [
        "Did you hear someone open the cardboard flap of a Jawbone UP24 product box packaging nearby?",
        "Visual distractor"
      ],
      [
        "Did you hear that dog barking nearby?",
        "Other segment"
      ],
      [
        "I think I heard audience clapping and cheering.",
        "Sound distractor"
      ],
      [
        "Did you hear that cat meowing nearby?",
        "Near content"
      ],
      [
        "Did you hear those birds chirping nearby?",
        "Other segment"
      ],
      [
        "Did you hear the metal gate creak?",
        "Near content"
      ],
      [
        "Did you hear those birds chirping far away?",
        "Near content"
      ]
    ],
    "windows": [
      [
        0,
        8.041666666666666
      ],
      [
        8.041666666666666,
        16.25
      ],
      [
        16.25,
        24.25
      ]
    ],
    "slot": 2
  },
  {
    "id": "NS",
    "question": "What is spoken in the video during the bird vocalization?",
    "options": [
      [
        "I feel really bad for his family, you know.",
        "Other segment"
      ],
      [
        "Umm, yeah, the elderly woman is holding a small black dog.",
        "Visual distractor"
      ],
      [
        "Joe, do you think he knew I loved him?",
        "Other segment"
      ],
      [
        "I can hear applause.",
        "Sound distractor"
      ],
      [
        "Umm. Maybe.",
        "Near content"
      ],
      [
        "The woman is wearing a white top.",
        "Visual distractor"
      ],
      [
        "Joe, do you think he knew I missed him?",
        "Near content"
      ],
      [
        "I can hear a bird cawing.",
        "Sound distractor"
      ],
      [
        "I feel really bad for his parents, you know.",
        "Near content"
      ],
      [
        "Umm. Yeah.",
        "Reference answer"
      ]
    ],
    "windows": [
      [
        0,
        4.833333333333333
      ],
      [
        4.833333333333333,
        9.666666666666666
      ],
      [
        9.666666666666666,
        14.5
      ]
    ],
    "slot": 1
  }
];
const models = [["VideoLLaMA 2.1-AV", 26.8, 47.7, 45.3, 0.1, 5.3, 13.3, 20.2, 15.9, 38.6, 44.7, 25.8], ["Baichuan-Omni 1.5", 18.0, 27.3, 17.0, 44.4, 15.8, 6.3, 4.2, 1.4, 39.5, 41.7, 21.6], ["Qwen2.5-Omni", 5.3, 3.1, 2.9, 82.6, 21.9, 22.1, 16.6, 6.4, 40.1, 38.4, 23.9], ["Qwen3-Omni-Instruct", 46.0, 39.0, 20.3, 51.0, 47.5, 52.4, 31.8, 10.0, 40.7, 39.4, 37.8], ["OmniVinci", 27.6, 44.1, 29.1, 63.8, 29.1, 28.0, 17.5, 5.5, 44.1, 43.0, 33.2], ["MiniCPM-o 4.5", 14.0, 4.4, 0.1, 43.6, 79.0, 42.2, 38.5, 18.6, 45.4, 47.7, 33.4], ["Ming-Flash-Omni 2.0", 25.7, 21.0, 24.3, 50.1, 13.6, 60.1, 13.5, 12.3, 40.7, 39.7, 30.1], ["Nemotron 3 Nano Omni", 10.3, 10.1, 8.4, 54.0, 24.5, 9.2, 9.7, 8.2, 36.7, 39.7, 21.1], ["Gemma 4", 15.5, 9.3, 4.9, 50.5, 12.8, 13.0, 4.1, 5.2, 37.8, 39.3, 19.2], ["video-SALMONN 2 Pro", 3.7, 0.1, 0.0, 59.6, 78.1, 21.4, 11.0, 12.7, 42.6, 46.4, 27.6], ["Qwen3.8-Omni-Flash", 27.8, 16.8, 8.2, 79.5, 71.3, 87.2, 63.9, 13.6, 51.9, 51.7, 47.2], ["Doubao Seed 2.0 Lite", 31.4, 9.1, 1.0, 53.4, 70.0, 66.5, 62.0, 16.8, 47.8, 49.3, 40.7], ["Doubao Seed 2.1 Lite", 33.3, 14.9, 2.9, 74.1, 93.0, 78.6, 78.8, 25.9, 54.0, 56.3, 51.2], ["MiMo-V2.6-Flash", 18.3, 10.1, 4.9, 39.5, 65.2, 31.4, 26.0, 15.4, 40.2, 50.2, 30.1], ["Gemini 3.5 Flash-Lite", 46.9, 33.3, 10.6, 17.8, 30.9, 7.9, 4.4, 10.0, 43.5, 53.6, 25.9], ["Gemini 3.6 Flash", 77.5, 70.7, 42.9, 52.4, 92.6, 58.7, 68.6, 32.7, 51.9, 62.6, 61.0], ["Gemini 3.8 Flash", 59.6, 45.0, 25.6, 40.6, 67.8, 37.7, 42.0, 27.7, 49.7, 60.6, 45.6]];
const counts = {"SV": 700, "NV": 700, "PV": 700, "NS": 680, "VS": 543, "SN": 504, "VN": 481, "PN": 220, "NP": 324, "VP": 302};
