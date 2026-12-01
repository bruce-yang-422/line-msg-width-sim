// 推薦模型清單：等級、費率與三語說明。更新時請同步調整 verifiedOn 與 sources。
const modelCatalog = {
  "verifiedOn": "2026-12-01",
  "currency": "USD",
  "pricingUnit": "per_1000000_text_tokens",
  "pricingBasis": {
    "zh-Hant": "標準文字 API 費率，採一般短文案適用的價位。",
    "en": "Standard text API rates at the price tier that applies to typical short drafts.",
    "ja": "一般的な短い文面に適用される標準テキストAPI料金です。"
  },
  "tiers": {
    "balanced": {
      "zh-Hant": "均衡推薦（CP 值）",
      "en": "Balanced (best value)",
      "ja": "バランス（コスパ重視）"
    },
    "flagship": {
      "zh-Hant": "旗艦（高費用）",
      "en": "Flagship (higher cost)",
      "ja": "フラッグシップ（高コスト）"
    },
    "economy": {
      "zh-Hant": "快速省錢",
      "en": "Fast and low cost",
      "ja": "高速・低コスト"
    }
  },
  "providers": {
    "gemini": [
      {
        "tier": "balanced",
        "id": "gemini-3.5-flash-lite",
        "label": "Gemini 3.5 Flash-Lite",
        "releasedOn": "2026-07-21",
        "price": {
          "input": 0.3,
          "output": 2.5
        },
        "description": {
          "zh-Hant": "適合一般通知、條列與短文。",
          "en": "Good for everyday notices, lists, and short text.",
          "ja": "一般的な通知、箇条書き、短文に適しています。"
        },
        "sources": {
          "pricing": "https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite",
          "release": "https://aistudio.google.com/docs/changelog#07-21-2026"
        }
      },
      {
        "tier": "flagship",
        "id": "gemini-3.8-flash",
        "label": "Gemini 3.8 Flash",
        "releasedOn": "2026-09-02",
        "price": {
          "input": 0.75,
          "output": 3.75
        },
        "description": {
          "zh-Hant": "適合結構複雜的公告或長文。",
          "en": "Good for complex announcements or long text.",
          "ja": "構成が複雑なお知らせや長文に適しています。"
        },
        "sources": {
          "pricing": "https://aistudio.google.com/docs/pricing#gemini-3.8-flash",
          "release": "https://aistudio.google.com/docs/changelog#09-02-2026"
        },
        "priceChanges": [
          {
            "effectiveOn": "2027-01-01",
            "input": 1.5,
            "output": 7.5
          }
        ]
      },
      {
        "tier": "economy",
        "id": "gemini-3.1-flash-lite",
        "label": "Gemini 3.1 Flash-Lite",
        "releasedOn": "2026-05-07",
        "price": {
          "input": 0.25,
          "output": 1.5
        },
        "description": {
          "zh-Hant": "適合短文與重複性高的資料列。",
          "en": "Good for short text and repetitive data rows.",
          "ja": "短文や繰り返しの多いデータ行に適しています。"
        },
        "sources": {
          "pricing": "https://aistudio.google.com/docs/pricing#gemini-3.1-flash-lite",
          "release": "https://aistudio.google.com/docs/changelog#05-07-2026"
        }
      }
    ],
    "openai": [
      {
        "tier": "balanced",
        "id": "gpt-6.2-sol",
        "label": "GPT-6.2 Sol",
        "releasedOn": "2026-11-17",
        "price": {
          "input": 2,
          "output": 10
        },
        "description": {
          "zh-Hant": "適合一般公告與混合格式文案。",
          "en": "Good for general announcements and mixed-format drafts.",
          "ja": "一般的なお知らせや形式が混在した文面に適しています。"
        },
        "sources": {
          "pricing": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
          "release": "https://developers.openai.com/api/docs/changelog"
        }
      },
      {
        "tier": "flagship",
        "id": "gpt-6.2-astra",
        "label": "GPT-6.2 Astra",
        "releasedOn": "2026-11-17",
        "price": {
          "input": 8,
          "output": 40
        },
        "description": {
          "zh-Hant": "適合複雜或需要辨識多層結構的文案。",
          "en": "Good for complex drafts with nested structure.",
          "ja": "複雑な文面や多層構造の文面に適しています。"
        },
        "sources": {
          "pricing": "https://developers.openai.com/api/docs/models/gpt-6.2-astra",
          "release": "https://developers.openai.com/api/docs/changelog"
        }
      },
      {
        "tier": "economy",
        "id": "gpt-6-luna",
        "label": "GPT-6 Luna",
        "releasedOn": "2026-09-22",
        "price": {
          "input": 0.1,
          "output": 0.5
        },
        "description": {
          "zh-Hant": "適合短通知和大量相似文案。",
          "en": "Good for short notices and many similar drafts.",
          "ja": "短い通知や似た文面の大量処理に適しています。"
        },
        "sources": {
          "pricing": "https://developers.openai.com/api/docs/models/gpt-6-luna",
          "release": "https://developers.openai.com/api/docs/changelog"
        }
      }
    ],
    "claude": [
      {
        "tier": "balanced",
        "id": "claude-sonnet-5-5",
        "label": "Claude Sonnet 5.5",
        "releasedOn": "2026-09-28",
        "price": {
          "input": 2,
          "output": 10
        },
        "description": {
          "zh-Hant": "適合一般文章、公告與詩詞。",
          "en": "Good for articles, announcements, and poems.",
          "ja": "一般的な文章、お知らせ、詩歌に適しています。"
        },
        "sources": {
          "pricing": "https://platform.claude.com/docs/en/models/sonnet-5-5/overview",
          "release": "https://platform.claude.com/docs/en/models/sonnet-5-5/overview"
        }
      },
      {
        "tier": "flagship",
        "id": "claude-fable-5-2",
        "label": "Claude Fable 5.2",
        "releasedOn": "2026-11-09",
        "price": {
          "input": 8,
          "output": 40
        },
        "description": {
          "zh-Hant": "適合結構複雜、需要細分段落的文案。",
          "en": "Good for complex drafts that need fine-grained breaks.",
          "ja": "構成が複雑で細かな改行が必要な文面に適しています。"
        },
        "sources": {
          "pricing": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
          "release": "https://platform.claude.com/docs/en/models/fable-5-2/overview"
        }
      },
      {
        "tier": "economy",
        "id": "claude-haiku-5-5",
        "label": "Claude Haiku 5.5",
        "releasedOn": "2026-10-07",
        "price": {
          "input": 0.1,
          "output": 0.5
        },
        "description": {
          "zh-Hant": "適合短公告和條列。",
          "en": "Good for short announcements and lists.",
          "ja": "短いお知らせや箇条書きに適しています。"
        },
        "sources": {
          "pricing": "https://platform.claude.com/docs/en/models/haiku-5-5/overview",
          "release": "https://platform.claude.com/docs/en/models/haiku-5-5/overview"
        },
        "maxInputTokensAtRate": 100000
      }
    ]
  }
};
