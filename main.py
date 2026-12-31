from exa_py import Exa

exa = Exa('hidden')

query = input('Search here: ')

response = exa.search(
    query,
    num_results=5,
    type='keyword',
    include_domains=['https://www.tiktok.com','https://www.instagram.com'],
)

for result in response.results:
    print(f'Title: {result.title}')
    print(f'URL: {result.url}')
    print()