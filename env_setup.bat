@echo off

echo Starting installation: dotenv
call npm install dotenv
echo Completed installation: dotenv

echo Starting installation: @faker-js/faker
call npm install @faker-js/faker@10.6.0
echo Completed installation: @faker-js/faker

echo Starting installation: luxon
call npm install luxon
echo Completed installation: luxon

echo Starting installation: ajv
call npm install ajv
echo Completed installation: ajv

echo Starting installation: csv-parse
call npm install csv-parse
echo Completed installation: csv-parse

echo Starting installation: xlsx
call npm install https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz
echo Completed installation: xlsx

echo Starting installation: allure-playwright
call npm install allure-playwright
echo Completed installation: allure-playwright

echo Starting installation: @axe-core/playwright
call npm install @axe-core/playwright
echo Completed installation: @axe-core/playwright

echo Starting installation: @types/node
call npm install -D @types/node
echo Completed installation: @types/node

echo Starting installation: mysql2
call npm install mysql2
echo Completed installation: mysql2
