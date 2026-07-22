def build_prompt(user_query, retrieved_docs):

    context = ""

    for doc in retrieved_docs:
        context += f"Page: {doc['title']}\nURL: {doc['url']}\nContent: {doc['content']}\n\n"

    prompt = f"""
You are a website navigation assistant.

Use ONLY the information below.

{context}

User question:
{user_query}

Answer clearly and include URL if relevant.
"""

    return prompt
