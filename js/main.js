Vue.component('cardform', {
    template: `
    <form @submit.prevent="onSubmit" class="card-form">
    <h1>Ввод карточки</h1>
    <p v-if="errors.length">
    <b>Пожалуйста, исправьте ошибку(и):</b>
    <ul>
    <li v-for="error in errors">{{ error }}</li>
    </ul>
    </p>
    <p><label for="name">Заголовок</label>
    <input name="name" type="text" v-model="name">
    </p>
    <p class="todo-input">
    <label for="name">Описание задачи</label>
    <textarea name="desc" v-model="description"></textarea>
    </p>
    <p class="deadline-input">
    <label for="name">Дедлайн задачи</label>
    <input name="desc" type="date" v-model="deadline">
    </p>
    <input type="submit" value="Добавить карточку">
    </p>
    </form>
    `,
    data(){ 
       return { name: null,
        description: null,
        deadline: null,
        errors: [],
    }
    },
    methods: {
        onSubmit(){
            this.errors = [];
            if(this.name && this.description && this.deadline){
            let cardInfo = {
                id: Date.now() + Math.random(),
                name: this.name,
                desc: this.description,
                deadline: this.deadline,
                added_date: new Date(),
                edited: null
            };
            eventTire.$emit('card-submit', cardInfo);
            this.name = null;
            this.description = null;
            this.deadline = null;
        } else {
            if(!this.name) this.errors.push("Укажите заголовок.");
            if(!this.description) this.errors.push("Укажите описание задачи.");
            if(!this.deadline) this.errors.push("Укажите дату дедлайна.");
        }
        },
    }
}
)



Vue.component('card', {
    props: {
        cardinfo: {
            type: Object,
            required: true
        },
        completed: {
            type: Array,
            required: false,
            default: () => []
        },
        currentColumn: {
            type: Number,
            required: true
        }
    },
    template:  `
    <div class="card">
        <div v-if="!editing">
            <div class="card-info">
                <div class="card-name">
                <div>{{ cardinfo.name }}</div>
                <form v-if="currentColumn==1" @submit.prevent="onDeleteSubmit">
                <input class="x" type="submit" value='X'>
                </form>
                </div>
            </div>
            <div>
                <p style="padding: 5px">{{cardinfo.desc}}</p>
            </div>
        </div>
        <form v-else @submit.prevent="onEditSubmit">
            <div class="card-info">
                <span class="card-name"><input name="name" type="text" v-model="cardinfo.name"></span>
            </div>
            <div>
                <p><textarea name="description" v-model="cardinfo.desc"></textarea></p>
            </div>
            <input type="submit" value='Подтвердить'>
        </form>
        <p v-if="errors.length">
            <li v-for="error in errors">{{ error }}</li>
        </p>
        <div class="card-list">
            <div class="dateinfo">
                Добавлено {{ cardinfo.added_date.getDate() + '-' + (cardinfo.added_date.getMonth()+1) + '-' + cardinfo.added_date.getFullYear() + ' at ' +  cardinfo.added_date.getHours() + ':' + cardinfo.added_date.getMinutes()}}
                Дедлайн {{ deadline.getDate() + '-' + (deadline.getMonth()+1) + '-' + deadline.getFullYear() }}
                <span v-if="cardinfo.edited">Отредактировано {{ cardinfo.edited.getDate() + '-' + (cardinfo.edited.getMonth()+1) + '-' + cardinfo.edited.getFullYear() + ' at ' +  cardinfo.edited.getHours() + ':' + cardinfo.edited.getMinutes()}}</span>
                <span style="color: red" v-if="completeDate && completeDate >= deadline">Просрочено</span>
                <span style="color: green" v-else-if="completeDate && completeDate < deadline">Выполнено в срок</span>
            </div>
            <div v-if="cardinfo.reason">
            <p> Причина возврата: {{ cardinfo.reason }} </p>
            </div>
            <div>
            <form v-if="!editing && currentColumn!=4" @submit.prevent="onEdit">
                <input type="submit" value='Редактировать'>
            </form>
            </div>
            <div style="display: flex; flex-direction: column; align-items: center">
            <form v-if="currentColumn!=4" @submit.prevent="onMoveSubmit">
                <input type="submit" value='Переместить в следующий столбец'>
            </form>
            <form v-if="currentColumn==3" @submit.prevent="onReturnSubmit">
            <div v-if="!return_">
                <button type="button" @click="onReturn">Вернуть</button>
            </div>
            <div v-else>
                <label>Причина</label>
                <input type="text" v-model="return_reason">
                <button type="button" @click="onReturn">Отмена</button>
                <input type="submit" value="Подтвердить">
            </div>
            </form>
            </div>
        </div>
    </div>
    `,
    data(){
        return {
            deadline: new Date(this.cardinfo.deadline),
            completeDate: new Date(this.cardinfo.completeDate),
            editing: false,
            return_: false,
            return_reason: null,
            errors: []
        }
    },
    methods:{
    onDeleteSubmit(){
        eventTire.$emit('delete-card', this.cardinfo)
        },
    onEditSubmit(){
        if(this.cardinfo.name && this.cardinfo.desc){
            this.cardinfo.edited = new Date();
            this.editing = false;
            eventTire.$emit('edit-card', this.cardinfo);
        }
        },
    onEdit(){
        this.editing = true;
    },
    onMoveSubmit(){
        movinCard = {cardInfo: this.cardinfo, target: +this.currentColumn + 1}
        eventTire.$emit('move-in-next', movinCard)
    },
    onReturn(){
        if(this.return_){
            this.return_ = false
        }else{this.return_ = true}
    },
    onReturnSubmit (){
        this.errors = []
        if(this.return_reason){
        this.cardinfo["reason"] = this.return_reason
        console.log(this.cardinfo.reason)
        movinCard = {cardInfo: this.cardinfo, target: +this.currentColumn - 1}
        eventTire.$emit('move-in-previous', movinCard)
        this.return_reason = null
        }else{
            this.errors.push("Укажите причину возврата")
        }
    }
},
    
});

Vue.component('cardcolumn', {
    props: {
        columnid: {
            type: Number,
            required: true
        }
    },
    template: `
    <div class="card-column">
    <h1>Карточек: {{cards.length}} </h1>
    <div class="cards">
    <div v-for="card of cards">
     <card
            :key="'col' + columnid + '-' + card.id"
            :cardinfo="card"
            :currentColumn="columnid"
            :disabledCol='disabled'
        ></card>
    </div>
    </div>
    </div>
    `,
    data(){
       return{ 
        cards: [],
        disabled: false
       }
    },
    methods: {
        findCardIndexInThatColumn(cardInfo) {
            return this.cards.findIndex(card => card.id === cardInfo.id)
        },
        saveData(){
            const key = 'cardsInColumn' + this.columnid;
            const dataToSave = {
                    cards: this.cards,
                    columnid: this.columnid
                };
                sessionStorage.setItem(key, JSON.stringify(dataToSave));
        }
    },
    mounted(){
        eventTire.$on('card-submit', cardInfo => {
            if(this.columnid == 1)
            this.cards.push(cardInfo);

        }),
        eventTire.$on('move-in-next', movinCard => {
            if(this.columnid == movinCard.target - 1)
            {
                const removeIndex = this.findCardIndexInThatColumn(movinCard.cardInfo);
                this.cards.splice(removeIndex, 1); 
            }
            if(this.columnid == movinCard.target)
            {  const exists = this.cards.some(item => item.id === movinCard.cardInfo.id);
                if (!exists){
                if(this.columnid == 4){
                    movinCard.cardInfo["completeDate"] = new Date()
                }
                this.cards.push(movinCard.cardInfo);
                return;
                }
            };
    })
        eventTire.$on('move-in-previous', movinCard => {
            if(this.columnid == movinCard.target + 1)
            {
                const removeIndex = this.findCardIndexInThatColumn(movinCard.cardInfo);
                this.cards.splice(removeIndex, 1); 
            }
            if(this.columnid == movinCard.target)
            {  const exists = this.cards.some(item => item.id === movinCard.cardInfo.id);
                if (!exists){
                this.cards.push(movinCard.cardInfo);
                return;
                }
            };
    })
        eventTire.$on('delete-card', cardinfo => {
            let removeIndex;
            removeIndex = this.findCardIndexInThatColumn(cardinfo);
            if(removeIndex != -1)
            this.cards.splice(removeIndex, 1);
            })
        eventTire.$on('edit-card', cardinfo => {
            let removeIndex;
            editIndex = this.findCardIndexInThatColumn(cardinfo);
            if(editIndex != -1)
            this.cards[editIndex] = cardinfo;
            })
    },
    watch: {
        cards: {
            handler() {
                this.saveData()
                if(this.cards.length >= 5 && this.columnid == 2){
                eventTire.$emit('second-full')
            }
            },
            deep: true
        }
    },
    created() {
        const key = 'cardsInColumn' + this.columnid;
        const savedData = sessionStorage.getItem(key);
        if(savedData)
        {
        let parsed = JSON.parse(savedData);
        if (parsed.cards) {
            parsed.cards = parsed.cards.map(card => {
                if (card.added_date) {
                    card.added_date = new Date(card.added_date);
                }
                if (card.deadline) {
                    card.deadline = new Date(card.deadline);
                }
                if (card.edited) {
                    card.edited = new Date(card.edited);
                }
                return card;
            });
        }
        this.cards = parsed.cards;
        }

        const dataToSave = {
                    cards: this.cards,
                    columnid: this.columnid
                };
        sessionStorage.setItem(key, JSON.stringify(dataToSave));
    }
});

Vue.component("tabs", {
    template: `
        <div style="display:flex; flex-direction:column; align-items: center">
            <div class="tabs">
            <span @click="tab='columns'">Карты</span> <span @click="tab='form'">Добавить карту</span>
            </div>
        

            <div v-show="tab=='columns'" class="columns">
                <div class="column">
                    <h1>Запланированные задачи</h1>
                    <cardcolumn columnid="1"></cardcolumn>
                </div>
                <div class="column">
                    <h1>Задачи в работе</h1>
                    <cardcolumn columnid="2"></cardcolumn>
                </div>
                <div class="column">
                    <h1>Тестирование</h1>
                    <cardcolumn columnid="3"></cardcolumn>
                </div>
                <div class="column">
                    <h1>Выполненые задачи</h1>
                    <cardcolumn columnid="4"></cardcolumn>
                </div>
            </div>

            <div v-show="tab=='form'">
                <cardform ></cardform>
            </div>

        </div>
        `,
        data (){
            return {
                tab: "columns"
            }
        }
})


let eventTire = new Vue();

let canban = new Vue({
    el: ".canban"
});