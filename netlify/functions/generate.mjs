export default async function handler(request) {

    if (request.method !== "POST") {

        return new Response(
            JSON.stringify({
                error: "Método não permitido."
            }),
            {
                status: 405,
                headers: {
                    "Content-Type":
                        "application/json"
                }
            }
        );

    }


    const apiKey =
        process.env.OPENAI_API_KEY;


    if (!apiKey) {

        return new Response(
            JSON.stringify({
                error:
                    "OPENAI_API_KEY não configurada no Netlify."
            }),
            {
                status: 500,
                headers: {
                    "Content-Type":
                        "application/json"
                }
            }
        );

    }


    let dados;


    try {

        dados =
            await request.json();

    } catch {

        return new Response(
            JSON.stringify({
                error:
                    "Dados inválidos."
            }),
            {
                status: 400,
                headers: {
                    "Content-Type":
                        "application/json"
                }
            }
        );

    }


    const categoria =
        dados.category ||
        "Fé e Encorajamento";


    const nome =
        typeof dados.name === "string"
            ? dados.name.substring(0, 35)
            : "";


    /*
    =====================================
    PEDIDO PARA A IA
    =====================================
    */

    const resposta =
        await fetch(
            "https://api.openai.com/v1/responses",
            {

                method:
                    "POST",

                headers: {

                    "Content-Type":
                        "application/json",

                    "Authorization":
                        `Bearer ${apiKey}`

                },

                body:
                    JSON.stringify({

                        model:
                            process.env.OPENAI_TEXT_MODEL ||
                            "gpt-5.6",

                        input: [

                            {

                                role:
                                    "system",

                                content:
                                    "Você é um escritor brasileiro especializado em mensagens cristãs. Escreva em português do Brasil. Crie mensagens originais, emocionantes, positivas e fáceis de compartilhar. Não invente versículos bíblicos. Não use hashtags. Responda somente com uma mensagem entre 20 e 50 palavras."

                            },

                            {

                                role:
                                    "user",

                                content:
                                    `Crie uma mensagem inédita sobre ${categoria}. ${nome ? `A mensagem pode ser direcionada para ${nome}.` : ""}`

                            }

                        ],

                        max_output_tokens:
                            200

                    })

            }
        );


    if (
        !resposta.ok
    ) {

        const erro =
            await resposta.text();


        return new Response(
            JSON.stringify({

                error:
                    "Erro na API de IA: " +
                    erro.substring(
                        0,
                        500
                    )

            }),
            {
                status: 502,
                headers: {
                    "Content-Type":
                        "application/json"
                }
            }
        );

    }


    const resultado =
        await resposta.json();


    const mensagem =
        (
            resultado.output_text ||
            ""
        ).trim();


    if (!mensagem) {

        return new Response(
            JSON.stringify({

                error:
                    "A IA não retornou uma mensagem."

            }),
            {
                status: 502,
                headers: {
                    "Content-Type":
                        "application/json"
                }
            }
        );

    }


    /*
    =====================================
    DEVOLVE PARA O HTML
    =====================================
    */

    return new Response(

        JSON.stringify({

            message:
                mensagem

        }),

        {

            status: 200,

            headers: {

                "Content-Type":
                    "application/json"

            }

        }

    );

}
