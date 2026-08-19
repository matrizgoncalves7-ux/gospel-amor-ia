export default async function handler(request) {

    // =========================================
    // VERIFICA MÉTODO
    // =========================================

    if (request.method !== "POST") {

        return new Response(
            JSON.stringify({
                error: "Método não permitido."
            }),
            {
                status: 405,
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

    }


    // =========================================
    // PEGA A CHAVE DA API
    // =========================================

    const apiKey =
        process.env.OPENAI_API_KEY;


    if (!apiKey) {

        return new Response(
            JSON.stringify({
                error:
                    "A chave OPENAI_API_KEY não foi configurada no Netlify."
            }),
            {
                status: 500,
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

    }


    // =========================================
    // RECEBE OS DADOS DO INDEX.HTML
    // =========================================

    let dados;

    try {

        dados =
            await request.json();

    } catch (erro) {

        return new Response(
            JSON.stringify({
                error:
                    "Os dados enviados são inválidos."
            }),
            {
                status: 400,
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

    }


    // =========================================
    // CATEGORIA
    // =========================================

    const categoria =
        dados.category ||
        "Fé e Encorajamento";


    // =========================================
    // NOME
    // =========================================

    const nome =
        typeof dados.name === "string"
            ? dados.name.substring(0, 35)
            : "";


    // =========================================
    // PROMPT DA IA
    // =========================================

    const prompt =
        `
Crie uma mensagem cristã inédita em português
do Brasil.

Categoria:
${categoria}

${nome
    ? `A mensagem pode ser direcionada para ${nome}.`
    : ""
}

REGRAS:

- A mensagem deve ser original.
- Deve ser emocionante.
- Deve transmitir esperança.
- Deve ser positiva.
- Deve ser fácil de entender.
- Deve ser adequada para compartilhar nas redes sociais.
- Não invente versículos bíblicos.
- Não coloque hashtags.
- Não coloque título.
- Não coloque explicações.
- Retorne somente a mensagem.
- Use entre 20 e 50 palavras.
        `;


    // =========================================
    // CHAMADA PARA A OPENAI
    // =========================================

    let resposta;

    try {

        resposta =
            await fetch(
                "https://api.openai.com/v1/responses",
                {

                    method: "POST",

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
                                    role: "system",

                                    content:
                                        "Você é um escritor profissional de mensagens cristãs brasileiras."
                                },

                                {
                                    role: "user",

                                    content:
                                        prompt
                                }

                            ],

                            max_output_tokens:
                                250

                        })

                }
            );

    } catch (erro) {

        return new Response(
            JSON.stringify({
                error:
                    "Não foi possível conectar à API."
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


    // =========================================
    // VERIFICA RESPOSTA DA OPENAI
    // =========================================

    if (!resposta.ok) {

        const erro =
            await resposta.text();


        return new Response(
            JSON.stringify({

                error:
                    "Erro da API: " +
                    erro.substring(0, 500)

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


    // =========================================
    // CONVERTE RESPOSTA
    // =========================================

    let resultado;

    try {

        resultado =
            await resposta.json();

    } catch {

        return new Response(
            JSON.stringify({

                error:
                    "Resposta da IA inválida."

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


    // =========================================
    // PEGA O TEXTO GERADO
    // =========================================

    let mensagem =
        resultado.output_text || "";


    mensagem =
        mensagem.trim();


    // =========================================
    // VERIFICA SE VEIO MENSAGEM
    // =========================================

    if (!mensagem) {

        return new Response(
            JSON.stringify({

                error:
                    "A IA não retornou nenhuma mensagem."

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


    // =========================================
    // DEVOLVE PARA O INDEX.HTML
    // =========================================

    return new Response(

        JSON.stringify({

            success: true,

            message:
                mensagem

        }),

        {

            status: 200,

            headers: {

                "Content-Type":
                    "application/json",

                "Cache-Control":
                    "no-store"

            }

        }

    );

}
