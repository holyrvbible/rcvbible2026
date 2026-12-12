import { PageSpinner } from "../components/PageSpinner";
import { BkAbbr, BkAbbrNum } from "../data/bibleMetadata";
import type { LocaleBookNames } from "../data/localeTypes";
import { useBookNames } from "../data/useBookNames";
import { Fragment } from "react/jsx-runtime";
import { useStrings } from "../data/useStrings";
import type { StringName, StringsData } from "../data/en-US/strings";
import { useLocale } from "../data/useLocale";
import { FadeLine, VerticalFadeLine } from "../components/FadeLine";
import { linkTo } from "../utils/links";
import { LinkButton } from "../components/LinkButton";
import styles from "./Home.module.css";
import { useState, type CSSProperties } from "react";
import {
  ActionIcon,
  Center,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { IconSearch, IconX } from "@tabler/icons-react";
import { useSetDocumentTitle } from "../utils/useSetDocumentTitle";
import { useIsMobile } from "../utils/useIsMobile";
import { smoothScrollToTop } from "../utils/scrollToElement";

type BookGroups = { name: StringName; books: BkAbbr[] }[];

const OldGroups: BookGroups = [
  { name: "booksOfMoses", books: ["Gen", "Exo", "Lev", "Num", "Deu"] },
  {
    name: "historyOfIsrael",
    books: [
      "Jos",
      "Jdg",
      "Rut",
      "1Sa",
      "2Sa",
      "1Ki",
      "2Ki",
      "1Ch",
      "2Ch",
      "Ezr",
      "Neh",
      "Est",
    ],
  },
  {
    name: "booksOfPoetry",
    books: ["Job", "Psa", "Prv", "Ecc", "SoS"],
  },
  {
    name: "majorProphets",
    books: ["Isa", "Jer", "Lam", "Ezk", "Dan"],
  },
  {
    name: "minorProphets",
    books: [
      "Hos",
      "Joe",
      "Amo",
      "Oba",
      "Jon",
      "Mic",
      "Nah",
      "Hab",
      "Zep",
      "Hag",
      "Zec",
      "Mal",
    ],
  },
];

const NewGroups: BookGroups = [
  { name: "theGospel", books: ["Mat", "Mrk", "Luk", "Joh"] },
  { name: "earlyChurch", books: ["Act"] },
  {
    name: "epistlesOfPaul",
    books: [
      "Rom",
      "1Co",
      "2Co",
      "Gal",
      "Eph",
      "Phi",
      "Col",
      "1Th",
      "2Th",
      "1Ti",
      "2Ti",
      "Tit",
      "Phm",
    ],
  },
  {
    name: "otherEpistles",
    books: ["Heb", "Jam", "1Pe", "2Pe", "1Jo", "2Jo", "3Jo", "Jud"],
  },
  {
    name: "secondComingOfChrist",
    books: ["Rev"],
  },
];

export const Home: React.FC = () => {
  return useIsMobile() ? <MobileHome /> : <DesktopHome />;
};

const DesktopHome: React.FC = () => {
  const locale = useLocale();
  const bookNames = useBookNames(locale);
  const strings = useStrings();

  useSetDocumentTitle(strings?.websiteShortTitle);

  if (!bookNames || !strings) {
    return <PageSpinner />;
  }

  return (
    <Stack gap="xs" px="sm" py="lg" align="stretch" flex={1}>
      <Stack gap={2} align="center">
        <Title
          order={1}
          className={styles.title}
          dangerouslySetInnerHTML={{ __html: strings.websiteTitle }}
        />
        <div className={styles.subTitle}>{strings.websiteSubtitle}</div>
      </Stack>

      <div className={styles.allBooks}>
        <div className={styles.booksStack}>
          <FadeLine />
          <div className={styles.stackTitle}>{strings.oldTestament}</div>
          <BooksGroup
            groups={OldGroups}
            bookNames={bookNames}
            strings={strings}
          />
        </div>

        <div className={styles.verticalFadeLine}>
          <VerticalFadeLine />
        </div>

        <div className={styles.booksStack}>
          <FadeLine />
          <div className={styles.stackTitle}>{strings.newTestament}</div>
          <BooksGroup
            groups={NewGroups}
            bookNames={bookNames}
            strings={strings}
          />
        </div>
      </div>

      <FadeLine />

      <BackToTopButton label={strings.backToTop} />
    </Stack>
  );
};

const BooksGroup: React.FC<{
  groups: BookGroups;
  bookNames: LocaleBookNames;
  strings: StringsData;
}> = ({ groups, bookNames, strings }) => {
  return groups.map((group) => {
    return (
      <Fragment key={group.name}>
        <FadeLine />
        <div className={styles.booksSection}>
          <div className={styles.booksSectionTitle}>{strings[group.name]}</div>
          <div className={styles.bookList}>
            {group.books.map((abbr) => {
              // Reset to 1 for New Testament.
              const num = (BkAbbrNum[abbr] % 39) + 1;

              return (
                <div className={styles.book} key={abbr}>
                  <LinkButton
                    className={styles.bookLink}
                    to={linkTo(abbr)}
                    // Need to override the default style in LinkButton.
                    style={{
                      justifyContent: "flex-start",
                      padding: "0 0 0 12px",
                      color: "#4444cf",
                      borderRadius: 10,
                    }}
                  >
                    <span className={styles.bookNumber}>{num}</span>{" "}
                    {bookNames[abbr].full}
                  </LinkButton>
                </div>
              );
            })}
          </div>
        </div>
      </Fragment>
    );
  });
};

const MobileHome: React.FC = () => {
  const locale = useLocale();
  const bookNames = useBookNames(locale);
  const strings = useStrings();
  const [search, setSearch] = useState("");

  useSetDocumentTitle(strings?.websiteShortTitle);

  if (!bookNames || !strings) {
    return <PageSpinner />;
  }

  const filterGroups = (groups: BookGroups): BookGroups => {
    const query = search.trim().toLowerCase();
    if (!query) return groups;

    return groups
      .map((group) => ({
        ...group,
        books: group.books.filter((abbr) => {
          const full = bookNames[abbr].full.toLowerCase();
          const long = bookNames[abbr].long.toLowerCase();
          return (
            full.includes(query) ||
            long.includes(query) ||
            abbr.toLowerCase().includes(query)
          );
        }),
      }))
      .filter((group) => group.books.length > 0);
  };

  const filteredOld = filterGroups(OldGroups);
  const filteredNew = filterGroups(NewGroups);

  return (
    <Stack gap="xs" px="sm" py="md" align="stretch" flex={1}>
      <Stack gap={2} align="center">
        <Title
          order={1}
          className={styles.title}
          fz="105%"
          dangerouslySetInnerHTML={{ __html: strings.websiteTitle }}
        />
        <Text fz="70%" fs="italic" c="dimmed">
          {strings.websiteSubtitle}
        </Text>
      </Stack>

      <TextInput
        size="xs"
        radius="md"
        value={search}
        onChange={(e) => {
          setSearch(e.currentTarget.value);
        }}
        leftSection={<IconSearch size={14} />}
        rightSection={
          search ? (
            <ActionIcon
              size="xs"
              variant="subtle"
              color="gray"
              onClick={() => {
                setSearch("");
              }}
              aria-label="Clear search"
            >
              <IconX size={12} />
            </ActionIcon>
          ) : null
        }
      />

      <SimpleGrid mt={6} cols={2} spacing="sm" verticalSpacing="sm" w="100%">
        <MobileTestamentColumn
          title={strings.oldTestament}
          groups={filteredOld}
          bookNames={bookNames}
          strings={strings}
        />
        <MobileTestamentColumn
          title={strings.newTestament}
          groups={filteredNew}
          bookNames={bookNames}
          strings={strings}
        />
      </SimpleGrid>

      <FadeLine />

      <BackToTopButton label={strings.backToTop} style={{ fontSize: "80%" }} />
    </Stack>
  );
};

const MobileTestamentColumn: React.FC<{
  title: string;
  groups: BookGroups;
  bookNames: LocaleBookNames;
  strings: StringsData;
}> = ({ title, groups, bookNames, strings }) => {
  return (
    <Stack gap={8}>
      <Title
        order={2}
        fz="80%"
        fw={550}
        ta="center"
        style={{ fontFamily: "serif" }}
        opacity={0.6}
      >
        {title}
      </Title>
      <FadeLine />

      {groups.map((group) => (
        <Fragment key={group.name}>
          <Stack gap={4}>
            <Title
              order={3}
              fz="55%"
              fw={550}
              tt="uppercase"
              style={{
                color: "rgb(175, 131, 1)",
                opacity: 0.7,
                fontFamily: "sans-serif",
              }}
            >
              {strings[group.name]}
            </Title>
            <Stack gap={0}>
              {group.books.map((abbr) => {
                const num = (BkAbbrNum[abbr] % 39) + 1;
                return (
                  <LinkButton
                    key={abbr}
                    className={styles.bookLink}
                    to={linkTo(abbr)}
                    style={{
                      justifyContent: "flex-start",
                      padding: 4,
                      color: "#4444cf",
                      borderRadius: 6,
                      fontSize: "14px",
                    }}
                  >
                    <span className={styles.bookNumber}>{num}</span>{" "}
                    <Text span size="14px">
                      {bookNames[abbr].full}
                    </Text>
                  </LinkButton>
                );
              })}
            </Stack>
          </Stack>
        </Fragment>
      ))}
    </Stack>
  );
};

const BackToTopButton: React.FC<{ label: string; style?: CSSProperties }> = ({
  label,
  style,
}) => {
  return (
    <Center pb={50}>
      <LinkButton
        to=""
        onClick={(e) => {
          e.preventDefault();
          smoothScrollToTop();
        }}
        style={{
          opacity: 0.5,
          fontFamily: "serif",
          fontStyle: "italic",
          ...style,
        }}
      >
        {label}
      </LinkButton>
    </Center>
  );
};
