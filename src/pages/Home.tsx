/*
Noir Romance / Glassmorphism
- Routes for Gift + Tabs
*/

import { Switch, Route, Redirect } from "wouter";
import AppShell from "@/pages/AppShell";
import GiftPage from "@/pages/Gift";
import TabHome from "@/pages/tabs/TabHome";
import TabPromises from "@/pages/tabs/TabPromises";
import TabMessages from "@/pages/tabs/TabMessages";
import TabPhotos from "@/pages/tabs/TabPhotos";
import TabVideos from "@/pages/tabs/TabVideos";
import TabLetter from "@/pages/tabs/TabLetter";
import TabMusic from "@/pages/tabs/TabMusic";
import TabQuiz from "@/pages/tabs/TabQuiz";

export default function Home() {
  return (
    <Switch>
      <Route path="/gift" component={GiftPage} />

      <Route path="/app/home">
        <AppShell>
          <TabHome />
        </AppShell>
      </Route>
      <Route path="/app/promises">
        <AppShell>
          <TabPromises />
        </AppShell>
      </Route>
      <Route path="/app/messages">
        <AppShell>
          <TabMessages />
        </AppShell>
      </Route>
      <Route path="/app/photos">
        <AppShell>
          <TabPhotos />
        </AppShell>
      </Route>
      <Route path="/app/videos">
        <AppShell>
          <TabVideos />
        </AppShell>
      </Route>
      <Route path="/app/letter">
        <AppShell>
          <TabLetter />
        </AppShell>
      </Route>
      <Route path="/app/music">
        <AppShell>
          <TabMusic />
        </AppShell>
      </Route>
      <Route path="/app/quiz">
        <AppShell>
          <TabQuiz />
        </AppShell>
      </Route>

      {/* default */}
      <Route path="/">
        <Redirect to="/gift" />
      </Route>

      {/* fallback */}
      <Route>
        <Redirect to="/gift" />
      </Route>
    </Switch>
  );
}
