PYTHON_COMMUNITY_SECTIONS = [
    {
        "title": "Major Python User Groups",
        "items": [
            "Hyderabad Python User Group (HydPy)",
            "PyDelhi - Python Delhi User Group",
            "PythonPune",
            "BangPypers - Bangalore Python User Group",
            "Mumbai Python User Group (MumPy)",
            "Chennai Python User Group (ChennaiPy)",
            "Kolkata Python User Group (PyKolkata)",
            "Ahmedabad Python User Group (PyAhmedabad)",
            "Kochi Python User Group (KochiPy)",
            "Jaipur Python User Group (PyJaipur)",
            "BelPy",
            "Django Girls BLR",
            "PyLucknow",
            "PyIndore",
            "PyChandigarh",
            "PyBhubaneswar",
            "PyNagpur",
            "PySurat",
            "PyCoimbatore",
            "PyTrivandrum",
            "PyPatna",
            "VizagPy",
            "PyGoa",
            "PyMysuru",
            "PyMadurai",
            "PyNoida",
            "PyGurugram",
            "PyKanpur",
        ],
    },
    {
        "title": "Global Python Meetup Communities",
        "items": [
            "The New York Python Meetup Group",
            "London Python Meetup",
            "Chicago Python User Group (ChiPy)",
            "San Francisco Python Meetup",
            "Boston Python Meetup",
            "Seattle Python Meetup",
            "Toronto Python User Group",
            "Vancouver Python Meetup",
            "Melbourne Python Charmers",
            "Sydney Python User Group",
        ],
    },
    {
        "title": "PyData / Data Science Python Meetups",
        "items": [
            "PyData London",
            "PyData Chicago",
            "PyData Berlin",
            "PyData Amsterdam",
            "PyData Paris",
            "PyData Barcelona",
            "PyData Madrid",
            "PyData Zurich",
            "PyData Tokyo",
            "PyData Singapore",
        ],
    },
    {
        "title": "Python + AI / ML Communities",
        "items": [
            "SF Data Science",
            "AI & ML Python Developers",
            "Machine Learning with Python Meetup",
            "Practical Data Science Meetup",
            "Deep Learning with Python",
            "Python for Data Science",
            "Python for AI Engineers",
            "Python for Quant Finance",
            "Python AI Research Group",
            "Python NLP Meetup",
        ],
    },
    {
        "title": "Regional Python Communities",
        "items": [
            "Buenos Aires Python Meetup",
            "Python NEA",
            "Python Argentina",
            "Python Brazil",
            "Python Mexico",
            "Python Chile",
            "Python Colombia",
            "Python Peru",
            "Python Uruguay",
            "Python Costa Rica",
        ],
    },
    {
        "title": "European Python Groups",
        "items": [
            "Berlin Python Meetup",
            "Amsterdam Python Meetup",
            "Paris Python Meetup",
            "Madrid Python Meetup",
            "Lisbon Python Meetup",
            "Barcelona Python Meetup",
            "Prague Python Meetup",
            "Warsaw Python Meetup",
            "Vienna Python Meetup",
            "Stockholm Python Meetup",
        ],
    },
    {
        "title": "Asia Python Groups",
        "items": [
            "Tokyo Python Meetup",
            "Seoul Python Meetup",
            "Taipei Python Meetup",
            "Hong Kong Python Meetup",
            "Singapore Python Meetup",
            "Bangkok Python Meetup",
            "Jakarta Python Meetup",
            "Kuala Lumpur Python Meetup",
            "Manila Python Meetup",
            "Dhaka Python Meetup",
        ],
    },
    {
        "title": "Africa Python Groups",
        "items": [
            "Nairobi Python Meetup",
            "Lagos Python Meetup",
            "Accra Python Meetup",
            "Cape Town Python Meetup",
            "Johannesburg Python Meetup",
            "Cairo Python Meetup",
            "Tunis Python Meetup",
            "Casablanca Python Meetup",
            "Addis Ababa Python Meetup",
            "Kigali Python Meetup",
        ],
    },
    {
        "title": "Developer / Programming Python Groups",
        "items": [
            "Python Hackathons",
            "Python Developers Network",
            "Python Coding Dojo",
            "Python Beginners Meetup",
            "Python Study Group",
            "Python Web Developers",
            "Python API Developers",
            "Python Automation Group",
            "Python DevOps Meetup",
            "Python Backend Developers",
        ],
    },
    {
        "title": "Specialized Python Communities",
        "items": [
            "Django Developers Meetup",
            "Flask Developers Meetup",
            "FastAPI Developers Meetup",
            "Python Testing Meetup",
            "Python Security Meetup",
            "Python Robotics Meetup",
            "Python Game Developers Meetup",
            "Python IoT Meetup",
            "Python Cloud Developers Meetup",
            "Python Blockchain Developers",
        ],
    },
    {
        "title": "Additional Python Meetup Communities",
        "items": [
            "Nubank Data Science & ML Meetup",
            "Designers + Geeks",
            "New York Code & Coffee",
            "Le Wagon Tech Meetup",
            "Data Engineering with Python",
            "Lazy Learners Python Group",
            "Python Leiden User Group",
            "Polars Python Meetup",
            "Amsterdam Data Academy Meetup",
            "Data Science Festival London",
            "ODSC AI London",
            "London Data Science Workshop",
            "Serverless London",
            "Distillery Tech Nights",
            "Datanautas Python Meetup",
            "Programming for Everybody (Python)",
            "Python Hackers Community",
            "PyMC Online Meetup",
            "Python Developers Circle",
        ],
    },
]

PYLADIES_COMMUNITIES = [
    "NYC PyLadies",
    "PyLadies Madrid",
    "PyLadies Vancouver",
    "PyLadies Los Angeles",
    "PyLadies Washington DC",
    "PyLadies Chicago",
    "PyLadies Berlin",
    "PyLadies Paris",
    "PyLadies London",
    "PyLadies Amsterdam",
    "PyLadies Bangalore",
    "PyLadies Mumbai",
    "PyLadies Dublin",
    "PyLadies Stockholm",
    "PyLadies Toronto",
    "PyLadies Melbourne",
    "PyLadies Sydney",
    "PyLadies Singapore",
    "PyLadies Taipei",
    "PyLadies India",
]

COMMUNITY_CATEGORY_MAP = {
    community: section["title"]
    for section in PYTHON_COMMUNITY_SECTIONS
    for community in section["items"]
}

for community in PYLADIES_COMMUNITIES:
    COMMUNITY_CATEGORY_MAP[community] = "PyLadies Communities"

# Legacy names still stored in older requests
LEGACY_COMMUNITY_ALIASES = {
    "HydPy": "Major Python User Groups",
    "PyDelhi": "Major Python User Groups",
    "BangPypers": "Major Python User Groups",
    "MumPy": "Major Python User Groups",
    "ChennaiPy": "Major Python User Groups",
    "PyKolkata": "Major Python User Groups",
    "PyAhmedabad": "Major Python User Groups",
    "KochiPy": "Major Python User Groups",
    "PyJaipur": "Major Python User Groups",
    "PythonPune": "Major Python User Groups",
    "BelPy": "Major Python User Groups",
    "Django Girls BLR": "Major Python User Groups",
    "Pyladies India": "PyLadies Communities",
}

COMMUNITY_CATEGORY_MAP.update(LEGACY_COMMUNITY_ALIASES)


def get_community_category(community_name):
    if not community_name:
        return ""
    normalized = normalize_community_name(community_name)
    return COMMUNITY_CATEGORY_MAP.get(normalized, "")


def normalize_community_name(community_name):
    if not community_name:
        return ""
    normalized = community_name.strip()
    for separator in ("->", "→"):
        if separator in normalized:
            return normalized.split(separator, 1)[1].strip()
    return normalized
