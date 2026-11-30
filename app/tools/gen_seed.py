import random
random.seed(7)
o=[]
o.append("""CREATE TABLE offices(officeCode INTEGER PRIMARY KEY, city TEXT, country TEXT);
CREATE TABLE employees(employeeNumber INTEGER PRIMARY KEY, lastName TEXT, firstName TEXT, officeCode INT REFERENCES offices, reportsTo INT, jobTitle TEXT);
CREATE TABLE customers(customerNumber INTEGER PRIMARY KEY, customerName TEXT, city TEXT, country TEXT, salesRepEmployeeNumber INT REFERENCES employees, creditLimit REAL);
CREATE TABLE productlines(productLine TEXT PRIMARY KEY, textDescription TEXT);
CREATE TABLE products(productCode TEXT PRIMARY KEY, productName TEXT, productLine TEXT REFERENCES productlines, quantityInStock INT, buyPrice REAL, MSRP REAL);
CREATE TABLE orders(orderNumber INTEGER PRIMARY KEY, orderDate TEXT, shippedDate TEXT, status TEXT, customerNumber INT REFERENCES customers);
CREATE TABLE orderdetails(orderNumber INT REFERENCES orders, productCode TEXT REFERENCES products, quantityOrdered INT, priceEach REAL, orderLineNumber INT, PRIMARY KEY(orderNumber,productCode));
CREATE TABLE payments(customerNumber INT REFERENCES customers, checkNumber TEXT, paymentDate TEXT, amount REAL, PRIMARY KEY(customerNumber,checkNumber));""")
offs=[(1,'San Francisco','USA'),(2,'Boston','USA'),(3,'Paris','France'),(4,'Tokyo','Japan')]
for x in offs:o.append("INSERT INTO offices VALUES(%d,'%s','%s');"%x)
emps=[(1002,'Murphy','Diane',1,None,'President'),(1056,'Patterson','Mary',1,1002,'VP Sales'),(1088,'Firrelli','Jeff',1,1002,'VP Marketing'),(1102,'Bondur','Gerard',3,1056,'Sale Manager'),(1143,'Bow','Anthony',1,1056,'Sales Rep'),(1165,'Jennings','Leslie',1,1143,'Sales Rep'),(1370,'Hernandez','Gerard',3,1102,'Sales Rep'),(1401,'Castillo','Pamela',2,1102,'Sales Rep'),(1501,'Bott','Larry',4,1102,'Sales Rep')]
for e in emps:o.append("INSERT INTO employees VALUES(%d,'%s','%s',%d,%s,'%s');"%(e[0],e[1],e[2],e[3],'NULL' if e[4] is None else e[4],e[5]))
cust=[('Atelier graphique','Nantes','France'),('Signal Gift Stores','Las Vegas','USA'),('Australian Collectors','Melbourne','Australia'),('La Rochelle Gifts','Nantes','France'),('Baane Mini Imports','Stavern','Norway'),('Mini Gifts Distributors','San Rafael','USA'),('Land of Toys Inc.','NYC','USA'),('Euro+ Shopping Channel','Madrid','Spain'),('Volvo Model Replicas','Lule','Sweden'),('Tokyo Collectables','Tokyo','Japan'),('Auto Canal Petit','Paris','France'),('Scandinavian Gift Ideas','Boras','Sweden'),('Never Orders Ltd','Oslo','Norway')]
reps=[1370,1165,1501,1370,1401,1165,1143,1370,1401,1501,1370,1401,None]
for i,(c,(n,ci,co)) in enumerate(zip(reps,cust)):
    o.append("INSERT INTO customers VALUES(%d,'%s','%s','%s',%s,%d);"%(100+i*7,n.replace("'","''"),ci,co,'NULL' if c is None else c,random.choice([21000,53800,71800,82200,114200,0])))
cids=[100+i*7 for i in range(len(cust))]
pl=['Classic Cars','Motorcycles','Planes','Ships','Trains','Vintage Cars']
for p in pl:o.append("INSERT INTO productlines VALUES('%s','%s models');"%(p,p))
prods=[]
for i in range(18):
    line=pl[i%6]; code='S%d_%d'%(10+i%6,1000+i*13); prods.append(code)
    buy=round(random.uniform(15,90),2); o.append("INSERT INTO products VALUES('%s','%s %d','%s',%d,%.2f,%.2f);"%(code,line[:-1] if line.endswith('s') else line,1900+i*3,line,random.randint(100,9000),buy,round(buy*random.uniform(1.4,2.2),2)))
st=['Shipped']*8+['In Process','Cancelled','On Hold']
for n in range(10100,10130):
    c=random.choice(cids[:-1]); y=random.choice([2003,2004,2005]); m=random.randint(1,12); d=random.randint(1,27)
    s=random.choice(st); sh='NULL' if s in('In Process','On Hold','Cancelled') else "'%d-%02d-%02d'"%(y,m,d+1)
    o.append("INSERT INTO orders VALUES(%d,'%d-%02d-%02d',%s,'%s',%d);"%(n,y,m,d,sh,s,c))
    for ln,pc in enumerate(random.sample(prods,random.randint(1,4)),1):
        o.append("INSERT INTO orderdetails VALUES(%d,'%s',%d,%.2f,%d);"%(n,pc,random.randint(10,60),round(random.uniform(30,150),2),ln))
k=0
for c in cids[:-2]:
    for j in range(random.randint(1,3)):
        k+=1;o.append("INSERT INTO payments VALUES(%d,'CK%04d','%d-%02d-%02d',%.2f);"%(c,k,random.choice([2003,2004,2005]),random.randint(1,12),random.randint(1,27),round(random.uniform(1500,60000),2)))
open('/home/oanh/NLP/app/tools/adb_seed.sql','w').write('\n'.join(o)+'\n')
