const { test, expect, beforeEach, describe } = require("@playwright/test");
const { loginWith, createBlogWith, createNewUser } = require("./helper");

describe("Blog app", () => {
  beforeEach(async ({ page, request }) => {
    await request.post("http://localhost:3003/api/testing/reset");
    await createNewUser(request, "oanh ho", "oanh", "oanh");
    await createNewUser(request, "banh mi", "khanh", "khanh");
    await page.goto("http://localhost:5173");
  });

  test("Login form is shown", async ({ page }) => {
    const locator = page.getByText("log in to application");
    await expect(locator).toBeVisible();
  });

  describe("Login", () => {
    test("succeeds with correct credentials", async ({ page }) => {
      await loginWith(page, "oanh", "oanh");
      await expect(page.getByText("oanh logged in")).toBeVisible();
    });

    test("fails with wrong credentials", async ({ page }) => {
      await loginWith(page, "oanh", "wrong");
      await expect(page.getByText("oanh logged in")).not.toBeVisible();
    });
  });

  describe("When logged in", () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, "oanh", "oanh");
    });

    test("a new blog can be created", async ({ page }) => {
      await createBlogWith(page, "this is a new blog", "anne", "example.com");
      console.log(page.content());
      await expect(page.getByText("this is a new blog anne")).toBeVisible();
    });

    describe("and several blogs exist", () => {
      beforeEach(async ({ page }) => {
        await createBlogWith(page, "this is a new blog", "anne", "example.com");
      });

      test("a blog can be liked", async ({ page }) => {
        await page.getByRole("button", { name: "view" }).click();
        await page.getByRole("button", { name: "like" }).click();
        await expect(page.getByText("1 likes")).toBeVisible();
      });

      test("a blog can be only deleted by its creator", async ({ page }) => {
        page.on("dialog", async dialog => {
          expect(dialog.message()).toBe(
            "Remove blog this is a new blog by anne"
          );
          await dialog.accept();
        });

        await page.getByRole("button", { name: "view" }).click();
        await page.getByRole("button", { name: "delete" }).click();
        await expect(
          page.getByText("this is a new blog anne")
        ).not.toBeVisible();
      });

      describe("and several users exist", () => {
        test("only the creator can see the delete button", async ({ page }) => {
          await page.getByRole("button", { name: "view" }).click();
          expect(page.getByRole("button", { name: "delete" })).toBeVisible();
        });

        test("not the creator can not see the delete button", async ({
          page,
        }) => {
          await page.getByRole("button", { name: "logout" }).click();
          await loginWith(page, "khanh", "khanh");
          await page.getByRole("button", { name: "view" }).click();
          expect(
            page.getByRole("button", { name: "delete" })
          ).not.toBeVisible();
        });

        describe("and several blogs exist", () => {
          beforeEach(async ({ page }) => {
            await createBlogWith(
              page,
              "this is another blog",
              "anne",
              "example.com"
            );
          });

          test("the blogs are arranged in the order according to the likes", async ({
            page,
          }) => {
            await page.locator("button.view").nth(0).click();
            await page.locator("button.like").nth(0).click();

            await page.locator("button.view").nth(1).click();
            await page.locator("button.like").nth(1).click();

            const nameBeforeSort = await page
              .locator(".title")
              .allTextContents();

            await expect(page.locator("span.likes").nth(0)).toContainText(
              "1 likes"
            );

            await expect(page.locator("span.likes").nth(1)).toContainText(
              "1 likes"
            );

            await page.locator("button.like").nth(1).click();

            await expect(page.locator("span.likes").nth(0)).toContainText(
              "2 likes"
            );

            const nameAfterSort = await page
              .locator(".title")
              .allTextContents();

            const sortedNames = [...nameBeforeSort].sort((a, b) =>
              b.localeCompare(a)
            );

            expect(nameAfterSort).toEqual(sortedNames);
          });
        });
      });
    });
  });
});
