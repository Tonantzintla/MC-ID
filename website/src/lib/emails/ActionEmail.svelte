<script lang="ts">
  import {
    Body,
    Button,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Img,
    Link,
    Preview,
    Section,
    Text
  } from "@better-svelte-email/components";

  interface Props {
    baseUrl: string;
    url: string;
    preview: string;
    heading: string;
    intro: string;
    action: string;
    note: string;
  }

  const { baseUrl, url, preview, heading, intro, action, note }: Props = $props();
</script>

<Html class="bg-black">
  <Head />

  <Body class="mx-auto my-auto bg-black px-2 font-sans">
    <Preview {preview} />
    <Container
      class="mx-auto my-[40px] max-w-[465px] rounded-xl border border-solid border-[#ffffff1a] bg-black p-[20px]">
      <Section>
        <Img src="{baseUrl}/assets/images/MC-ID-White.png" width="52" height="52" alt="MC-ID" class="mx-auto my-0" />
      </Section>
      <Heading as="h1" class="mx-0 my-[30px] p-0 text-center text-[24px] font-normal text-[#e6e6e6]">
        {heading}
      </Heading>
      <Text class="text-[14px] leading-[24px] text-[#e6e6e6]">Hello,</Text>
      <Text class="mt-[16px] text-[14px] leading-[24px] text-[#e6e6e6]">{intro}</Text>
      <Section class="mt-[32px] text-center">
        <Button
          class="rounded-md bg-[#00bc7d] px-5 py-3 text-center text-[12px] font-semibold text-[#0d542b] no-underline"
          href={url}>
          {action}
        </Button>
      </Section>
      <Text class="mt-[32px] text-[14px] leading-[24px] text-[#e6e6e6]">{note}</Text>
      <Hr style="border: 1px solid #ffffff1a" class="my-[32px] border-t border-solid !border-t-[#ffffff1a]" />
      <Text class="mt-[32px] text-[14px] leading-[24px] text-[#e6e6e6]">
        If the button above does not work, copy and paste the following link into your web browser:
      </Text>
      <Section class="text-center">
        <Link
          href={url}
          class="text-[14px] leading-[24px] break-all text-[#00bc7d]"
          target="_blank"
          rel="noopener noreferrer">
          {url}
        </Link>
      </Section>
    </Container>
  </Body>
</Html>
