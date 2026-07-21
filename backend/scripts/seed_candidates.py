"""
Seed Candidates Script
=======================
Populates the ``candidates`` collection with 30 male and 30 female realistic
candidates across four communities: litvish, chassidish, dati-leumi, sephardi.

Every detail is community-consistent:
  - Yeshiva / seminary matches the community
  - Clothing style, phone type, sub-sector all match
  - Last names are ethnically appropriate
  - Character traits and preferences are rich and specific

Usage
-----
    cd backend
    python scripts/seed_candidates.py           # insert if not already seeded
    python scripts/seed_candidates.py --force   # wipe all candidates and reseed

Cost estimate
-------------
Embeddings: ~60 candidates x 2 texts x ~$0.0002 = a few US cents.
"""

import argparse
import asyncio
import random
import sys
from datetime import date, datetime, timedelta
from pathlib import Path

_backend_dir = Path(__file__).resolve().parent.parent
if str(_backend_dir) not in sys.path:
    sys.path.insert(0, str(_backend_dir))

from motor.motor_asyncio import AsyncIOMotorClient

from app.config import get_settings
from app.services import embeddings

# ---------------------------------------------------------------------------
SEED_MARKER = "seed_v2"
RANDOM_SEED = 77

# ---------------------------------------------------------------------------
# Names per community
# ---------------------------------------------------------------------------

MALE_NAMES_LITVISH = [
    "משה", "אברהם", "יצחק", "אהרן", "שלמה", "נחמן", "פנחס",
    "אלעזר", "מנחם", "יהודה", "חיים", "בנימין", "שמואל", "דוד",
]
MALE_NAMES_CHASSIDISH = [
    "שמשון", "ישראל", "מרדכי", "פישל", "לייב", "זלמן", "שלום",
    "אהרן", "ברוך", "שמואל", "נחמן", "יוסף", "אלימלך", "יצחק",
]
MALE_NAMES_DATILEUMI = [
    "יואב", "עמיחי", "אלדד", "נתנאל", "אמיר", "רן", "גיא",
    "אייל", "ניר", "עומר", "תומר", "יניב", "שחר", "רועי",
]
MALE_NAMES_SEPHARDI = [
    "ציון", "יוסף", "שלום", "רפאל", "מיכאל", "דוד", "אליהו",
    "שמעון", "יעקב", "מאיר", "אברהם", "משה", "שלמה", "חיים",
]

FEMALE_NAMES_LITVISH = [
    "שרה", "רבקה", "רחל", "לאה", "מרים", "חנה", "ביילה",
    "פרידה", "שיינדל", "דבורה", "ברכה", "חיה", "מלכה", "פרומה",
]
FEMALE_NAMES_CHASSIDISH = [
    "פערל", "רייזל", "גיטל", "בריינדל", "מינדל", "זיסל", "רחל",
    "אסתר", "טויבע", "שפרה", "לאה", "רבקה", "מרים", "חנה",
]
FEMALE_NAMES_DATILEUMI = [
    "נועה", "תמר", "מיכל", "אביגיל", "שירה", "רוני", "ליאור",
    "יעל", "דנה", "שני", "אורית", "נטע", "הדר", "ליאת",
]
FEMALE_NAMES_SEPHARDI = [
    "שושנה", "ורד", "יפה", "נורית", "רחל", "לאה", "אסתר",
    "מזל", "שמחה", "חנה", "פנינה", "ריקי", "שירה", "רינה",
]

LAST_NAMES_ASHKENAZI = [
    "פרידמן", "גולדברג", "רוזנברג", "שטיינברג", "ויינברג", "פינקל",
    "ליכטנשטיין", "האלפרין", "הירשפלד", "שפירא", "ברנשטיין", "אדלשטיין",
    "וייס", "גרוס", "פרנקל", "לנדאו", "גרינבלט", "זילברמן",
    "רוטנברג", "בלום", "טייטלבוים", "פיינשטיין", "הורוויץ", "קפלן",
]
LAST_NAMES_SEPHARDI = [
    "אזולאי", "אביטבול", "בן-דוד", "חיון", "מלכה", "פרץ",
    "סבג", "שמש", "לוי", "כהן", "בוזגלו", "אוחיון",
    "בן-חמו", "חדד", "ביטון", "דהן", "מויאל", "נחום",
]
LAST_NAMES_COHEN_LEVI = ["כהן", "לוי", "כץ", "קהן"]

# ---------------------------------------------------------------------------
# Institutions
# ---------------------------------------------------------------------------

YESHIVAS_LITVISH = [
    "ישיבת מיר ירושלים", "ישיבת פוניבז'", "ישיבת חברון",
    "ישיבת בריסק", "ישיבת סלבודקא", "ישיבת קמניץ",
    "ישיבת גרודנא", "ישיבת אור ישראל", "ישיבת בית מתתיהו",
]
YESHIVAS_CHASSIDISH = [
    "ישיבת ויז'ניץ", "ישיבת גור", "ישיבת בעלז",
    "ישיבת סאטמר", "ישיבת סקווירא", "ישיבת בויאן",
    "ישיבת ספינקא", "ישיבת קרעטשניף",
]
YESHIVAS_DATILEUMI = [
    "ישיבת הר עציון", "ישיבת שעלבים", "ישיבת כרם ביבנה",
    "ישיבת מרכז הרב", "ישיבת ההסדר פתח תקווה", "ישיבת נתיב מאיר",
    "ישיבת אורות שאול",
]
YESHIVAS_SEPHARDI = [
    "ישיבת פורת יוסף", "ישיבת מאור ישראל", "ישיבת חכמי לובלין",
    "ישיבת נהר שלום", "ישיבת בית אל", "ישיבת שבת אחים",
]

SEMINARIES_LITVISH = [
    "סמינר בית יעקב הישן", "סמינר בנות שרה", "סמינר בנות חיה",
    "סמינר בית יעקב הירושלמי", "סמינר וולף",
]
SEMINARIES_CHASSIDISH = [
    "סמינר בית רבקה", "סמינר בנות ירושלים", "סמינר בנות אגודה",
    "סמינר בית אסתר",
]
SEMINARIES_DATILEUMI = [
    "מדרשת הר ברכה", "אולפנת בית אל", "מדרשת נגה",
    "אולפנת אורות", "מדרשת לינדנבאום", "אולפנת צהלה",
]
SEMINARIES_SEPHARDI = [
    "סמינר בית שפרה", "סמינר אורות", "סמינר בנות מרגלית",
    "סמינר מוריה",
]

# ---------------------------------------------------------------------------
# Community-specific pools
# ---------------------------------------------------------------------------

COMMUNITY_DATA = {
    "litvish": {
        "male_names": MALE_NAMES_LITVISH,
        "female_names": FEMALE_NAMES_LITVISH,
        "last_names": LAST_NAMES_ASHKENAZI + LAST_NAMES_COHEN_LEVI,
        "male_yeshivas": YESHIVAS_LITVISH,
        "female_seminaries": SEMINARIES_LITVISH,
        "cities": ["בני ברק", "ירושלים", "ביתר עילית", "מודיעין עילית", "בית שמש"],
        "phone_types": ["basic", "kosher", "kosher"],
        "male_clothing": ["חליפה שחורה וכובע", "חליפה שחורה ארוכה וכובע", "חליפה שחורה וכובע"],
        "female_clothing": ["שמרני מאוד", "צנוע קלאסי"],
        "sub_sectors": ["ליטאי ירושלמי", "ליטאי בני-ברקי", "ליטאי אמריקאי"],
        "male_professions": ["אברך כולל", "ר\"מ בישיבה קטנה", "מלמד", "סופר סת\"ם"],
        "female_professions": ["מורה בבית יעקב", "גננת", "מטפלת ילדים", "אחראית הוראה"],
        "halakha": ["פסקי הרב אלישיב זצ\"ל", "פסקי הרב שטיינמן זצ\"ל", "פסקי הרב קניבסקי"],
    },
    "chassidish": {
        "male_names": MALE_NAMES_CHASSIDISH,
        "female_names": FEMALE_NAMES_CHASSIDISH,
        "last_names": LAST_NAMES_ASHKENAZI + LAST_NAMES_COHEN_LEVI,
        "male_yeshivas": YESHIVAS_CHASSIDISH,
        "female_seminaries": SEMINARIES_CHASSIDISH,
        "cities": ["בני ברק", "ירושלים", "מודיעין עילית", "בית שמש", "אלעד"],
        "phone_types": ["basic", "basic", "kosher"],
        "male_clothing": ["חליפה שחורה/קפיטא ושטרימל", "חליפה שחורה וכובע עגול", "חליפה שחורה/קפיטא ושטרימל"],
        "female_clothing": ["שמרני מאוד", "שמרני מאוד"],
        "sub_sectors": ["גור", "בעלז", "ויז'ניץ", "סאטמר", "סקווירא"],
        "male_professions": ["אברך כולל", "סוחר", "עובד בעסק משפחתי", "אברך כולל"],
        "female_professions": ["מורה", "גננת", "מנהלת חנות", "אחראית מוסד"],
        "halakha": ["פסקי האדמו\"ר מגור", "פסקי האדמו\"ר מבעלז", "פסקי האדמו\"ר מויז'ניץ"],
    },
    "dati-leumi": {
        "male_names": MALE_NAMES_DATILEUMI,
        "female_names": FEMALE_NAMES_DATILEUMI,
        "last_names": LAST_NAMES_ASHKENAZI + LAST_NAMES_SEPHARDI,
        "male_yeshivas": YESHIVAS_DATILEUMI,
        "female_seminaries": SEMINARIES_DATILEUMI,
        "cities": ["ירושלים", "פתח תקווה", "רמת גן", "רחובות", "באר שבע", "חיפה", "אשדוד"],
        "phone_types": ["smartphone", "smartphone", "kosher"],
        "male_clothing": ["כיפה סרוגה וחולצה", "כיפה סרוגה וחולצה", "קז'ואל"],
        "female_clothing": ["צנוע מודרני", "צנוע קלאסי"],
        "sub_sectors": ["ציוני-דתי", "חרד\"ל", "תורני-מודרני"],
        "male_professions": ["מהנדס תוכנה", "רופא", "עורך דין", "מורה", "קצין צבאי", "כלכלן"],
        "female_professions": ["מורה", "רופאה", "פסיכולוגית", "עורכת דין", "מעצבת", "אחות"],
        "halakha": ["פסקי הרב ליכטנשטיין זצ\"ל", "פסקי הרב עמיטל זצ\"ל", "פסקי הרב אבינר"],
    },
    "sephardi": {
        "male_names": MALE_NAMES_SEPHARDI,
        "female_names": FEMALE_NAMES_SEPHARDI,
        "last_names": LAST_NAMES_SEPHARDI + LAST_NAMES_COHEN_LEVI,
        "male_yeshivas": YESHIVAS_SEPHARDI,
        "female_seminaries": SEMINARIES_SEPHARDI,
        "cities": ["אשדוד", "נתיבות", "באר שבע", "אופקים", "ירושלים", "בני ברק", "רחובות"],
        "phone_types": ["kosher", "smartphone", "kosher"],
        "male_clothing": ["חליפה ללא כובע", "חליפה שחורה וכובע", "מסורתי"],
        "female_clothing": ["צנוע קלאסי", "צנוע מודרני"],
        "sub_sectors": ["ספרדי", "תימני", "מרוקאי", "עיראקי"],
        "male_professions": ["אברך כולל", "מורה", "עובד עצמאי", "רואה חשבון", "מהנדס"],
        "female_professions": ["מורה", "גננת", "אחות", "מזכירה", "עובדת סוציאלית"],
        "halakha": ["פסקי הרב עובדיה יוסף זצ\"ל", "פסקי הרב יצחק יוסף", "פסקי הרב מאזוז"],
    },
}

# ---------------------------------------------------------------------------
# Rich character traits — per community, gender-specific
# ---------------------------------------------------------------------------

TRAITS_MALE = {
    "litvish": [
        "בחור רציני ושקוע בלימוד, בעל חריפות ובקיאות בגמרא. מידותיו מתוקנות ויחסו לזולת חם ואמיתי. שואף לשבת בכולל שנים רבות ולהרביץ תורה.",
        "אדם בעל אופי נעים ומאוזן, יודע להקשיב ולהתחשב. מתמיד בלימוד ומחויב לשמור על אורח חיים תורני מסורתי. חשוב לו שלום בית ואוירה חמה.",
        "בחור חרוץ ומסור, לומד בכולל בהתמדה ובשמחה. בעל חוש הומור עדין, יחסים טובים עם כל הסביבה, ומחויב לאידיאל של 'תורתו אומנותו'.",
        "אברך שקוע בעיון ובקי בהלכה, בעל דעת תורה ויראת שמים אמיתית. שקט ומפוכח, בעל יכולת לדבר על לב ולפתור בעיות בחכמה.",
    ],
    "chassidish": [
        "בחור חסידי שמח ובעל אהבת ישראל אמיתית. פועל לפי הדרכת האדמו\"ר, נלהב בתפילה ובלימוד. אוהב לשיר, לרקוד, ולהפיץ שמחה בסביבתו.",
        "צעיר ירא שמים עם קשר עמוק לחצר החסידית. בעל רגישות לזולת, מסייע לכל הצריך עזרה. שואף לבנות בית חסידי חם עם עוז ועליזות.",
        "אדם פשוט ואמיתי, בעל לב ענו ונפש טהורה. מאמין שלם בדרך החסידות ובכוח התפילה. חשוב לו צניעות, פשטות וקדושה בחיי היומיום.",
        "בחור תוסס ומלא חיים, עובד עצמאי ולומד בשקידה. מחויב לאדמו\"ר ולמנהגי האבות. מחפש בית של שמחת חיים ועבודת ה' מאהבה.",
    ],
    "dati-leumi": [
        "בחור ציוני-דתי, אידיאליסט ומעורב, שירת בחיל קרבי ולומד בישיבה בגרעין. בעל ראש פתוח, אוהב ארץ ישראל ועם ישראל. שואף לשלב תורה עם מקצוע.",
        "אדם בעל עולם ערכי עשיר, אוהב לימוד תורה ועוסק במקצוע מקצועי. מחפש בת זוג שותפה לחיים במובן המלא. חשוב לו שיח פתוח, כבוד הדדי ושותפות.",
        "צעיר שואף לשלב תורה, צבא ומקצוע בצורה מלאה. חי את האידיאל של 'תורה ועבודה'. בעל ידידים רבים, חם לב, ואוהב להעמיק בכל תחום.",
        "מהנדס בהכשרתו ובוגר ישיבה גבוהה. בעל חשיבה מסודרת ויצירתית, מחויב להלכה ולמדינה. מחפש אישה חכמה, עצמאית ובעלת ערכים מוצקים.",
    ],
    "sephardi": [
        "בחור ספרדי בעל מסורת עשירה, מכבד אב ואם, מחויב לפסקי מרן הרב עובדיה זצ\"ל. עובד בשקדנות ולומד בערבים. בעל אופי חם ומסביר פנים.",
        "אברך שקוע בתורה ונאמן למסורת ביתו. בעל קשר חזק למשפחה ולקהילה הספרדית. שואף לבית של תורה וכיבוד הורים, בשילוב עם יציבות כלכלית.",
        "צעיר מקצועי, ירא שמים ובעל מידות. גאה במורשתו הספרדית, שומר מסורת ופסיקה. אוהב לארח, ולהפיץ שמחה. מחפש אישה עם ערכים ואהבת ה'.",
        "בחור חם לב ועם ראש מעשי, עוסק במסחר ולומד תורה. נאמן לקהילה ולמנהגי אבותיו. חשוב לו בית חם, שולחן שבת עשיר, ושלום עם כולם.",
    ],
}

TRAITS_FEMALE = {
    "litvish": [
        "בחורה רצינית ומסורה, בעלת אהבת תורה עמוקה ומחויבות לאידיאל של 'בית של תורה'. מאורגנת, אחראית ובעלת חוש הומור עדין. מוכנה ושמחה לתמוך בבעל לומד.",
        "אישיות עדינה ושקטה, בעלת לב רחב ויד פתוחה לכל הצריך. חינכה את עצמה לערכים של צניעות, נתינה ושמחת חיים. שואפת לבנות בית של אמת ויראת שמים.",
        "בחורה חכמה ובעלת עומק, אוהבת ללמוד ולעיין. עובדת כמורה ומשקיעה בתלמידותיה. מחויבת לאורח חיים חרדי ולבניית בית ישראל אמיתי.",
        "צעירה בעלת מידות מצוינות, נאמנה, סבלנית ובעלת ראש. יודעת לנהל בית בשמחה ובכבוד. חשוב לה שהבית יהיה מקום של שקט, קדושה ולימוד.",
    ],
    "chassidish": [
        "בחורה חסידית עם נשמה חמה ונלהבת. גדלה בבית של שמחת חיים ואהבת ה'. שואפת לבנות בית חסידי מסורתי עם אוירה של אמונה, שמחה ואהבת ישראל.",
        "צעירה פשוטה ואמיתית, ירת שמים ובעלת מידות מתוקנות. מחויבת למנהגי האבות ולדרך החסידות. חשוב לה בית של ענווה, קדושה ושמחה פשוטה.",
        "בחורה עליזה ובעלת אנרגיה, אוהבת ילדים ומשפחה. עובדת כגננת ורואה בכך שליחות. שואפת לבנות בית חסידי גדול עם הרבה ילדים ושמחה.",
        "אישיות עמוקה ורוחנית, בעלת קשר עם ה' ועם בני אדם. צנועה, חכמה ובעלת תושייה. מחפשת בן זוג בעל יראת שמים אמיתית ונשמה גבוהה.",
    ],
    "dati-leumi": [
        "בחורה בוגרת שנת שירות ולומדת מקצוע. בעלת ראש פתוח, מחויבת להלכה ולמדינה. אוהבת לדון, ללמוד ולצמוח. מחפשת שותף לחיים עם ערכים ואידיאלים משותפים.",
        "צעירה עצמאית ובעלת כישרונות מגוונים. בוגרת מדרשה, עובדת בתחום הטיפולי. חשוב לה שיח פתוח, מחויבות הדדית, וביחד לגדול בתורה ובחיים.",
        "אישה בעלת אישיות חזקה ולב חם. אוהבת תורה, ארץ ישראל ועם ישראל. עוסקת בהוראה ורואה בכך שליחות. שואפת לבית של ערכים, שמחה ושותפות אמיתית.",
        "בחורה אינטלקטואלית ורגישה, אוהבת ספרות ומחשבת ישראל. מחויבת לדרך תורנית-ציונית. חשוב לה בן זוג שאפשר לדבר איתו על כל דבר ולצמוח יחד.",
    ],
    "sephardi": [
        "בחורה ספרדייה מסורתית, בעלת חום לב ואהבת משפחה. כיבוד הורים ושמחה הם ערכים עמוקים בחייה. מוכנה ושמחה לבנות בית של תורה ומסורת ספרדית.",
        "צעירה פתוחה ונחמדה, בעלת אופי מאוזן וחשיבה מעשית. עובדת כמורה ואוהבת את מקצועה. שואפת לבית חם, מכובד ומלא ערכים יהודיים.",
        "בחורה עם לב טוב וידיים עובדות. גדלה בבית ספרדי חם עם הרבה אחים. מחויבת לתורה ולמסורת. חשוב לה בן זוג שיודע לכבד את המשפחה ולאהוב את הבית.",
        "אישיות חמה וחברותית, בעלת כישרון בישול ואירוח. שומרת שבת ומועדים בהידור. שואפת לבית שהדלת תמיד פתוחה לאורחים ולמשפחה.",
    ],
}

# ---------------------------------------------------------------------------
# Preferences — per community, realistic and specific
# ---------------------------------------------------------------------------

PREFS_MALE = {
    "litvish": [
        "מחפש בחורה יראת שמים, צנועה, בעלת מידות טובות ואהבת תורה. חשוב לי שתהיה מוכנה ושמחה לתמוך בלימוד, ושיהיה בינינו שיתוף אמיתי בבניית בית של תורה.",
        "רוצה בחורה מבית תורני, בעלת אופי שקט ומאוזן, שמסורת המשפחה חשובה לה. חשוב לי צניעות, יושר, ויחס חם למשפחה. אין לי דרישות מיוחדות לגבי מקצוע.",
        "מחפש בת זוג שרואה בבניית בית ישראל שליחות, בעלת שמחת חיים ויחס חם. חשוב לי שתהיה מבית חרדי מסורתי, עם ערכים ברורים של תורה ויראת שמים.",
        "רוצה אישה שמחה, בעלת מידות מתוקנות ואהבת ה'. חשוב לי שנהיה מאותו רקע, שתוכל לנהל בית בחכמה, ושנוכל לגדול יחד ברוחניות.",
    ],
    "chassidish": [
        "מחפש בחורה מבית חסידי, בעלת שמחת חיים ואהבת ישראל. חשוב לי שתכיר ותכבד את הדרך החסידית ואת קשרי לאדמו\"ר. מעדיף ממגזרי.",
        "רוצה בת זוג פשוטה ואמיתית, בעלת לב טוב ויראת שמים. חשוב לי שתהיה מוכנה לחיות חיים של צניעות ופשטות. מבית חסידי בלבד.",
        "מחפש בחורה שרואה בשמחה ובאמונה את עיקר החיים. בעלת קשר למסורת החסידות, אוהבת ילדים ומשפחה. חשוב לי אווירה חמה ואמיתית.",
        "רוצה אישה שמחה, עליזה, בעלת נשמה חסידית. שתבין את חשיבות הקשר לחצר, לתפילה ולאדמו\"ר. מחפש שותפה אמיתית לדרך חסידות.",
    ],
    "dati-leumi": [
        "מחפש בחורה חכמה, בעלת ערכים, שאפשר לדבר איתה על הכל. חשוב לי שתהיה מחויבת להלכה, אוהבת ארץ ישראל, ועם ראש פתוח. מקצוע — לא חשוב, עצמאות — כן.",
        "רוצה בת זוג עם אישיות חזקה ועצמאית, שרוצה לצמוח יחד בתורה ובחיים. חשוב לי שנהיה שותפים אמיתיים — בהחלטות, בחינוך, ובכל תחום.",
        "מחפש אישה בעלת ערכים ציוניים-דתיים, אוהבת ארץ ישראל, עם ראש על הכתפיים. חשוב לי שיח פתוח, כנות, ויחס שווה ומכבד.",
        "רוצה בחורה שיודעת מה היא רוצה מחייה, בעלת מטרות ברורות, ואוהבת לימוד. לא חשוב לי מאיפה בדיוק, העיקר שיש ערכים משותפים ורצון לבנות יחד.",
    ],
    "sephardi": [
        "מחפש בחורה ספרדייה מסורתית, בעלת כיבוד הורים, אהבת משפחה ויראת שמים. חשוב לי שתדע לנהל בית חם ומכניס אורחים לפי המסורת הספרדית.",
        "רוצה בת זוג מבית ספרדי, בעלת אופי חם ופתוח. חשוב לי שתכבד את מנהגי המשפחה, שנהיה עם ערכים דומים ושהבית יהיה מקום של שמחה וכבוד.",
        "מחפש אישה שמחה ופתוחה, מבית ספרדי מסורתי. חשוב לי שתהיה מעוגנת בתורה ובמסורת, ובאותו זמן ריאלית ומעשית. כיבוד הורים — חובה.",
        "רוצה בחורה נעימה, בעלת מידות, אוהבת משפחה. לא חייבת להיות ספרדית בדיוק אבל חשוב שתכבד ותאהב את המסורת הספרדית ואת הערכים שלנו.",
    ],
}

PREFS_FEMALE = {
    "litvish": [
        "מחפשת בחור לומד, רציני, בעל מידות מתוקנות ויראת שמים אמיתית. חשוב לי שיהיה מבית תורני, שנוכל לבנות יחד בית של תורה ויראת שמים. לא מחפשת עובד.",
        "רוצה בחור אברך, שקוע בלימוד ובעל שאיפות רוחניות. חשוב לי שיהיה שקט, יציב ובעל מידות. אני מוכנה לפרנס בשמחה כדי שיוכל להמשיך ללמוד.",
        "מחפשת בן זוג תורני ורציני, שיכבד אותי ואת משפחתי. חשוב לי שיהיה מבית חרדי דומה לשלי, שנהיה בהסכמה על סגנון החיים, הבית והחינוך.",
        "רוצה אברך בעל אופי נעים ומאוזן, שיודע לשיח ולהקשיב. חשוב לי שיהיה אמיתי, שלא יהיה רק חיצוני. רצינות בלימוד — חובה.",
    ],
    "chassidish": [
        "מחפשת בחור חסידי, בעל שמחת חיים ויראת שמים. חשוב לי שיהיה מחובר לחצר ולאדמו\"ר, ושנוכל לבנות יחד בית חסידי חם ושמח. מבית חסידי בלבד.",
        "רוצה בחור ישר ואמיתי, פשוט ועם לב טוב. חשוב לי שיכבד את המסורת, שיהיה שמח בחלקו, ושנוכל להפיץ שמחה ואהבה בסביבתנו.",
        "מחפשת בן זוג שמח, חסידי, בעל אהבת ישראל. חשוב לי שיהיה עם ראש על הכתפיים — יודע לפרנס ולומד תורה. אוהבת בית גדול עם הרבה חיים.",
        "רוצה בחור בעל נשמה עמוקה, חסיד אמיתי, שיודע לתפלל ולשיר. חשוב לי שיהיה ענו, ירא שמים, ושנוכל לצמוח יחד בעבודת ה'.",
    ],
    "dati-leumi": [
        "מחפשת גבר עם ראש, בעל ערכים ציוניים-דתיים, שמחויב להלכה ולצמיחה. חשוב לי שיהיה מוכן לשיח פתוח, שיכבד את עצמאותי ושנצמח יחד.",
        "רוצה בן זוג שיהיה שותף אמיתי — בהחלטות, בחינוך הילדים, ובכל דבר. חשוב לי שיאהב ארץ ישראל, שיהיה אמיתי ועם ראש פתוח לחיים ולתורה.",
        "מחפשת גבר מחויב לתורה ולמדינה, בעל מקצוע, שיכול לשלב בין הכל. חשוב לי כנות, שיח, ובן זוג שרוצה לצמוח רוחנית ומקצועית.",
        "רוצה אדם עם אישיות, ביטחון עצמי, ואהבה אמיתית. חשוב לי שיהיה מחויב לאורח חיים דתי, אוהב ילדים, ושנוכל לבנות בית ישראלי מלא ערכים.",
    ],
    "sephardi": [
        "מחפשת בחור ספרדי מסורתי, בעל כיבוד הורים ואהבת משפחה. חשוב לי שיהיה ירא שמים, עובד ומפרנס, ושיאהב את המסורת הספרדית ואת הערכים שהובאו מהבית.",
        "רוצה בחור חם ופתוח, שמכבד את ההורים שלי ואת שלו. חשוב לי בית חם ומכניס אורחים, תפילה ושבת מסודרת. מעדיפה ממגזרי אבל לא חייב.",
        "מחפשת בן זוג שיודע מה הוא רוצה מחייו, בעל מקצוע ויציבות. חשוב לי שיהיה ירא שמים, שיכבד אותי ואת משפחתי, ושנבנה יחד בית ישראלי נאה.",
        "רוצה גבר עם ערכים, שמח בחלקו ומאמין. חשוב לי שיהיה מחויב לשמירת מסורת, שיאהב ילדים, ושנוכל לארח ולשמח את הסביבה.",
    ],
}

FATHER_PROFESSIONS = [
    "אברך כולל", "ראש כולל", "ר\"מ בישיבה", "סוחר", "רואה חשבון",
    "עורך דין", "רב קהילה", "מנהל בית ספר", "מהנדס", "רופא",
    "עצמאי", "מנהל עסק", "מורה", "סופר סת\"ם",
]
MOTHER_PROFESSIONS = [
    "מורה", "גננת", "אם בית", "מנהלת סמינר", "אחות", "פסיכולוגית",
    "מטפלת רגשית", "מורה לספרות", "עובדת סוציאלית", "מנהלת חנות",
]
CITIES_ALL = [
    "ירושלים", "בני ברק", "מודיעין עילית", "ביתר עילית", "בית שמש",
    "אלעד", "אשדוד", "נתיבות", "צפת", "פתח תקווה", "רחובות",
    "באר שבע", "חיפה", "רמת גן", "אופקים",
]
HAIR_COLORS = ["שחור", "חום כהה", "חום בהיר", "אדמוני", "כהה"]
LANGUAGES_POOL = [
    ["עברית"], ["עברית", "אידיש"], ["עברית", "אנגלית"],
    ["עברית", "אנגלית", "אידיש"], ["עברית", "צרפתית"],
    ["עברית", "ספרדית"], ["עברית", "רוסית"],
]
HOBBIES_POOL = [
    "לימוד תורה, טיולים בארץ, התנדבות בקהילה.",
    "קריאת ספרים, מוזיקה, בישול מסורתי.",
    "ספורט, לימוד עיון, פגישות עם חברים.",
    "ציור, מלאכת יד, הוראה פרטית.",
    "שחמט, ניגון בכינור, לימוד פרשת שבוע.",
    "בישול ואפייה, ביקור חולים, שיעורי תורה.",
    "ריצה, ספרות יהודית, חוגי העשרה.",
    "שירה בציבור, גינון, לימוד הלכה יומי.",
]


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _random_dob(min_age: int, max_age: int) -> date:
    today = date.today()
    age = random.randint(min_age, max_age)
    days_offset = random.randint(0, 364)
    return date(today.year - age, 1, 1) + timedelta(days=days_offset)


def _build_siblings(community: str) -> tuple[list[dict], int, int]:
    # Chassidish families tend to be larger
    if community == "chassidish":
        n = random.randint(4, 10)
    elif community == "litvish":
        n = random.randint(3, 8)
    else:
        n = random.randint(2, 6)

    siblings, brothers, sisters = [], 0, 0
    yeshivas = COMMUNITY_DATA[community]["male_yeshivas"]
    seminaries = COMMUNITY_DATA[community]["female_seminaries"]

    for _ in range(n):
        rel = random.choice(["brother", "sister"])
        if rel == "brother":
            brothers += 1
        else:
            sisters += 1
        married = random.random() < 0.5
        sib: dict = {
            "relation": rel,
            "age": random.randint(16, 40),
            "institution": random.choice(yeshivas if rel == "brother" else seminaries),
            "marital_status": "married" if married else "single",
            "spouse_lastname": None,
            "support_location": None,
            "spouse_study": None,
            "spouse_occupation": None,
        }
        if married:
            sib["spouse_lastname"] = random.choice(COMMUNITY_DATA[community]["last_names"])
            sib["support_location"] = random.choice(COMMUNITY_DATA[community]["cities"])
            sib["spouse_study"] = random.choice(yeshivas + seminaries)
            sib["spouse_occupation"] = random.choice(FATHER_PROFESSIONS + MOTHER_PROFESSIONS)
        siblings.append(sib)
    return siblings, brothers, sisters


def _pick_last_name(community: str, is_cohen: bool) -> str:
    if is_cohen and random.random() < 0.7:
        return random.choice(LAST_NAMES_COHEN_LEVI)
    return random.choice(COMMUNITY_DATA[community]["last_names"])


def _build_candidate(gender: str, community: str) -> dict:
    data = COMMUNITY_DATA[community]
    is_male = gender == "male"

    is_cohen = is_male and random.random() < 0.12
    first = random.choice(data["male_names"] if is_male else data["female_names"])
    last = _pick_last_name(community, is_cohen)

    min_age, max_age = (20, 31) if is_male else (18, 28)
    dob = _random_dob(min_age, max_age)
    today = date.today()
    age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))

    institution = random.choice(
        data["male_yeshivas"] if is_male else data["female_seminaries"]
    )
    profession = random.choice(
        data["male_professions"] if is_male else data["female_professions"]
    )
    siblings, n_brothers, n_sisters = _build_siblings(community)
    clothing = random.choice(data["male_clothing"] if is_male else data["female_clothing"])
    phone = random.choice(data["phone_types"])
    sub_sector = random.choice(data["sub_sectors"])
    halakha = random.choice(data["halakha"])
    city = random.choice(data["cities"])

    traits_pool = TRAITS_MALE[community] if is_male else TRAITS_FEMALE[community]
    prefs_pool = PREFS_MALE[community] if is_male else PREFS_FEMALE[community]
    char_traits = random.choice(traits_pool)
    prefs = random.choice(prefs_pool)

    now = datetime.utcnow()

    return {
        "first_name": first,
        "last_name": last,
        "gender": gender,
        "date_of_birth": datetime.combine(dob, datetime.min.time()),
        "age": age,
        "city": city,
        "community": community,
        "education": {
            "current_institution": institution,
            "current_study": random.choice([
                "חבורת גמרא", "סדר עיון", "סדר בקיאות",
                "לימודי הלכה", "תכנית הוראה", "לימודי מחשבת ישראל",
            ]),
            "previous_institutions": random.sample(
                data["male_yeshivas"] if is_male else data["female_seminaries"],
                k=min(2, len(data["male_yeshivas"] if is_male else data["female_seminaries"])),
            ),
            "is_primary_study": True,
            "study_type": "ישיבה גדולה" if is_male else "סמינר",
            "profession": profession,
            "jobs": [{
                "title": profession,
                "employer": random.choice(["מוסד חינוכי", "עצמאי/ת", "ארגון ציבורי", "עסק פרטי"]),
                "description": random.choice(["משרה מלאה", "משרה חלקית", "כולל / בלי עבודה"]),
            }],
        },
        "family": {
            "father_name": random.choice(MALE_NAMES_LITVISH + MALE_NAMES_SEPHARDI),
            "father_profession": random.choice(FATHER_PROFESSIONS),
            "father_is_cohen": is_cohen,
            "father_origin": random.choice(["אשכנזי", "ספרדי", "תימני", "מרוקאי", "פולני", "הונגרי"]),
            "father_occupation_details": "",
            "father_youth_study": random.choice(data["male_yeshivas"]),
            "father_phone": f"05{random.randint(0,9)}-{random.randint(1000000,9999999)}",
            "mother_name": random.choice(FEMALE_NAMES_LITVISH + FEMALE_NAMES_SEPHARDI),
            "mother_profession": random.choice(MOTHER_PROFESSIONS),
            "mother_origin": random.choice(["אשכנזייה", "ספרדייה", "תימנייה", "מרוקאית", "פולנייה"]),
            "mother_youth_study": random.choice(data["female_seminaries"]),
            "mother_parents_names": f"{random.choice(MALE_NAMES_LITVISH)} ו{random.choice(FEMALE_NAMES_LITVISH)}",
            "mother_phone": f"05{random.randint(0,9)}-{random.randint(1000000,9999999)}",
            "siblings": siblings,
            "num_brothers": n_brothers,
            "num_sisters": n_sisters,
            "family_style": random.choice(["חמה ופתוחה", "תורנית מסורתית", "מאוזנת", "חסידית חמה"]),
            "parents_marital_status": random.choices(
                ["married", "married", "married", "divorced"],
                weights=[85, 85, 85, 15],
            )[0],
            "family_openness": random.choice(["גבוהה", "בינונית", "שמרנית"]),
            "address": f"רחוב {random.randint(1,99)}, {city}",
            "family_notes": None,
            "contact_phones": [
                {"number": f"05{random.randint(0,9)}-{random.randint(1000000,9999999)}", "name": "אבא", "relation": "אב"},
                {"number": f"05{random.randint(0,9)}-{random.randint(1000000,9999999)}", "name": "אמא", "relation": "אם"},
            ],
        },
        "character_traits": char_traits,
        "preferences": prefs,
        "status": "active",
        "notes": None,
        "personal_status": "single",
        "sub_sector": sub_sector,
        "halakha_viewpoint": halakha,
        "languages": random.choice(LANGUAGES_POOL),
        "residence": random.choice(["עם ההורים", "שכירות", "דירה בשכונה"]),
        "financial_info": random.choice(["משפחה תומכת", "עצמאי/ת כלכלית", "תמיכה חלקית"]),
        "phone_type": phone,
        "openness": random.choice(["פתוח לרעיונות חדשים", "מסורתי ושמרני", "מאוזן"]),
        "clothing_style": clothing,
        "kova_suit_type": random.choice(["מגבעת רחבה", "מגבעת צרה", "כובע מהודר"]) if is_male else None,
        "has_headshot": random.random() < 0.55,
        "has_license": random.random() < 0.6,
        "is_cohen": is_cohen,
        "height": random.randint(166, 190) if is_male else random.randint(152, 174),
        "hair_color": random.choice(HAIR_COLORS),
        "hobbies_aspirations": random.choice(HOBBIES_POOL),
        "profile_embedding": [],
        "preferences_embedding": [],
        "profile_text_hash": "",
        "preferences_text_hash": "",
        "embedding_model": "",
        "embedding_updated_at": None,
        "created_by": None,
        "updated_by": None,
        "created_at": now,
        "updated_at": now,
        "seed_marker": SEED_MARKER,
    }


# ---------------------------------------------------------------------------
# Distribution: 30 male + 30 female across 4 communities
# ---------------------------------------------------------------------------

DISTRIBUTION = [
    ("litvish",    9,  9),   # 9 male, 9 female
    ("chassidish", 7,  7),   # 7 male, 7 female
    ("dati-leumi", 7,  7),   # 7 male, 7 female
    ("sephardi",   7,  7),   # 7 male, 7 female
]   # total: 30 male + 30 female = 60


# ---------------------------------------------------------------------------
# DB helpers
# ---------------------------------------------------------------------------

async def already_seeded(db) -> int:
    return await db["candidates"].count_documents({"seed_marker": SEED_MARKER})


async def clear_all_candidates(db) -> int:
    result = await db["candidates"].delete_many({})
    return result.deleted_count


async def insert_candidates(db) -> int:
    docs = []
    for community, n_male, n_female in DISTRIBUTION:
        for _ in range(n_male):
            docs.append(_build_candidate("male", community))
        for _ in range(n_female):
            docs.append(_build_candidate("female", community))

    result = await db["candidates"].insert_many(docs)
    total = len(result.inserted_ids)
    print(f"  [OK] Inserted {total} candidates across 4 communities.")
    return total


async def generate_embeddings(db) -> None:
    print("\nGenerating OpenAI embeddings (30-90 seconds)...")
    settings = get_settings()
    if not settings.openai_api_key or settings.openai_api_key.startswith("sk-your"):
        print("  [WARN] OPENAI_API_KEY not configured — skipping embeddings.")
        return

    total_updated = 0
    for _ in range(10):
        result = await embeddings.embed_candidates_bulk(db, force=False)
        total_updated += result["updated"]
        if result["updated"] == 0:
            break

    print(f"  [OK] Embeddings generated for {total_updated} candidates.")
    if result.get("failed"):
        print(f"  [WARN] {result['failed']} candidates failed to embed.")


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

async def main(force: bool) -> None:
    settings = get_settings()
    print(f"Connecting to MongoDB...")
    client = AsyncIOMotorClient(settings.mongodb_uri)
    try:
        await client.admin.command("ping")
        print("  [OK] Connected.")
    except Exception as exc:
        print(f"  [FAIL] {exc}")
        client.close()
        sys.exit(1)

    db = client[settings.mongodb_db_name]

    existing = await already_seeded(db)
    if existing > 0 and not force:
        print(f"\n{existing} seed candidates already exist.")
        print("Run with --force to delete all candidates and reseed.")
        client.close()
        return

    if force:
        removed = await clear_all_candidates(db)
        print(f"  --force: deleted {removed} existing candidates.")

    random.seed(RANDOM_SEED)
    await insert_candidates(db)
    await generate_embeddings(db)

    client.close()
    print("\n[DONE] 60 candidates seeded and ready for matching.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true",
                        help="Delete ALL candidates and reseed from scratch.")
    args = parser.parse_args()
    asyncio.run(main(force=args.force))
